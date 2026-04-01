import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
}

export function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmText = "확인",
    cancelText = "취소",
    showCancel = true,
}: ConfirmModalProps & { showCancel?: boolean }) {
    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent className="bg-white/95 backdrop-blur-xl border border-white/20 rounded-[32px] shadow-2xl">
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-[#03346C] text-xl font-black" style={{ fontFamily: "'Jua', sans-serif" }}>
                        {title}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-[#5A8AB2] font-bold">
                        {description}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="gap-2">
                    {showCancel && (
                        <AlertDialogCancel
                            onClick={onClose}
                            className="w-[80px] justify-center rounded-xl border-[#03346C]/10 text-[#5A8AB2] font-black hover:bg-gray-100"
                            style={{ fontFamily: "'Jua', sans-serif" }}
                        >
                            {cancelText}
                        </AlertDialogCancel>
                    )}
                    <AlertDialogAction
                        onClick={onConfirm}
                        className="w-[80px] justify-center bg-[#03346C] hover:bg-[#0455A8] text-white rounded-xl font-black"
                        style={{ fontFamily: "'Jua', sans-serif" }}
                    >
                        {confirmText}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
