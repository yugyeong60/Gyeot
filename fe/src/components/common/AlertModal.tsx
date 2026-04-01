import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface AlertModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    description: string;
    confirmText?: string;
    onConfirm?: () => void;
}

export function AlertModal({
    isOpen,
    onClose,
    title,
    description,
    confirmText = "확인",
    onConfirm,
}: AlertModalProps) {
    const handleConfirm = () => {
        if (onConfirm) onConfirm();
        onClose();
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent className="bg-white/95 backdrop-blur-xl border border-white/20 rounded-[32px] shadow-2xl max-w-sm">
                <AlertDialogHeader className="items-center text-center">
                    <AlertDialogTitle className="text-[#03346C] text-xl font-black mb-2" style={{ fontFamily: "'Jua', sans-serif" }}>
                        {title}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-[#5A8AB2] font-bold text-base">
                        {description}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="sm:justify-center">
                    <AlertDialogAction
                        onClick={handleConfirm}
                        className="w-full sm:w-[120px] bg-[#03346C] hover:bg-[#0455A8] text-white rounded-xl font-black py-6 text-lg shadow-md transition-all hover:-translate-y-0.5"
                        style={{ fontFamily: "'Jua', sans-serif" }}
                    >
                        {confirmText}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
