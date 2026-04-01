
let initQueue: Promise<void> = Promise.resolve();

export const acquireFaceMeshInitLock = async (): Promise<() => void> => {
    const current = initQueue;
    let release: (() => void) | undefined;
    const next = new Promise<void>(resolve => {
        release = resolve;
    });

    // Chain it
    initQueue = next;

    // Wait for previous to finish
    await current;

    return release!;
};
