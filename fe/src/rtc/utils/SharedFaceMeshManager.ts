import { FaceMesh, type Results } from '@mediapipe/face_mesh';
import { acquireFaceMeshInitLock } from './faceMeshLock';

type FaceMeshCallback = (results: Results) => void;

interface Subscriber {
    id: string; // Unique ID for each subscriber (e.g., participant identity)
    videoElement: HTMLVideoElement;
    callback: FaceMeshCallback;
    lastProcessed: number;
}

export class SharedFaceMeshManager {
    private static instance: SharedFaceMeshManager;
    private faceMesh: FaceMesh | null = null;
    private subscribers: Subscriber[] = [];
    private currentIndex: number = 0;
    private isProcessing: boolean = false;
    private isInitialized: boolean = false;

    private constructor() { }

    static getInstance(): SharedFaceMeshManager {
        if (!SharedFaceMeshManager.instance) {
            SharedFaceMeshManager.instance = new SharedFaceMeshManager();
        }
        return SharedFaceMeshManager.instance;
    }

    async initialize() {
        if (this.isInitialized || this.faceMesh) return;

        const releaseLock = await acquireFaceMeshInitLock();
        try {
            if (this.isInitialized || this.faceMesh) {
                releaseLock();
                return;
            }


            const faceMesh = new FaceMesh({
                locateFile: (file) =>
                    `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/${file}`
            });

            faceMesh.setOptions({
                maxNumFaces: 1,
                refineLandmarks: false,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });

            faceMesh.onResults((results) => {
                this.handleResults(results);
            });

            await faceMesh.initialize();
            this.faceMesh = faceMesh;
            this.isInitialized = true;

        } catch (error) {
            console.error("Failed to initialize Shared FaceMesh:", error);
        } finally {
            releaseLock();
        }
    }

    register(id: string, videoElement: HTMLVideoElement, callback: FaceMeshCallback) {
        // Prevent duplicate registration
        if (this.subscribers.some(sub => sub.id === id)) {
            // Update existing if needed
            const index = this.subscribers.findIndex(sub => sub.id === id);
            this.subscribers[index].videoElement = videoElement;
            this.subscribers[index].callback = callback;
            return;
        }

        this.subscribers.push({
            id,
            videoElement,
            callback,
            lastProcessed: 0
        });


        // Lazy initialize
        if (!this.isInitialized) {
            this.initialize();
        }
    }

    unregister(id: string) {
        this.subscribers = this.subscribers.filter(sub => sub.id !== id);

    }

    private currentProcessingId: string | null = null;

    async processNext() {
        if (!this.faceMesh || !this.isInitialized || this.subscribers.length === 0 || this.isProcessing) return;

        this.isProcessing = true;

        // Round Robin
        this.currentIndex = (this.currentIndex + 1) % this.subscribers.length;
        const subscriber = this.subscribers[this.currentIndex];

        if (!subscriber || !subscriber.videoElement || subscriber.videoElement.readyState < 2) {
            this.isProcessing = false;
            return;
        }

        this.currentProcessingId = subscriber.id;

        try {
            await this.faceMesh.send({ image: subscriber.videoElement });

            // Safety Guard: Force reset processing state if callback doesn't fire
            setTimeout(() => {
                // If we are still processing and the ID hasn't been cleared (meaning handleResults wasn't called)
                // OR if currentProcessingId became null but isProcessing stuck (less likely but possible)
                if (this.isProcessing && this.currentProcessingId === subscriber.id) {
                    console.warn(`[SharedFaceMesh] Forced reset for ${subscriber.id} (timeout)`);
                    this.currentProcessingId = null;
                    this.isProcessing = false;
                }
            }, 300);

        } catch (error) {
            console.error("Error processing frame:", error);
            this.isProcessing = false; // Reset on error
            this.currentProcessingId = null;
        }
        // invoked handleResults will unset isProcessing under normal conditions
    }

    private handleResults(results: Results) {
        if (this.currentProcessingId) {
            const subscriber = this.subscribers.find(sub => sub.id === this.currentProcessingId);
            if (subscriber) {
                subscriber.callback(results);
                subscriber.lastProcessed = Date.now();
            }
            this.currentProcessingId = null;
        }
        this.isProcessing = false;
    }

    destroy() {
        if (this.faceMesh) {
            try {
                this.faceMesh.close();
            } catch (e) { console.warn("Error closing FaceMesh", e) }
            this.faceMesh = null;
        }
        this.isInitialized = false;
        this.isProcessing = false;
        this.currentProcessingId = null;
        this.currentIndex = 0;
        this.subscribers = [];

        // Reset Singleton Instance so next usage creates a fresh one
        SharedFaceMeshManager.instance = null as any;
    }
}
