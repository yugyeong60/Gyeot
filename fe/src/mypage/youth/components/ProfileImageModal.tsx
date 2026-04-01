import { useState, useRef } from 'react';
import { X, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProfileImageModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentImage?: string;
    onSave: (imageUrl: string) => void;
}

// 샘플 아바타 이미지 (실제 구현 시 서버에서 가져오거나 에셋 사용)
const avatarOptions = [
    { id: 1, color: 'bg-red-200' },
    { id: 2, color: 'bg-orange-200' },
    { id: 3, color: 'bg-yellow-200' },
    { id: 4, color: 'bg-green-200' },
    { id: 5, color: 'bg-blue-200' },
    { id: 6, color: 'bg-indigo-200' },
    { id: 7, color: 'bg-purple-200' },
    { id: 8, color: 'bg-pink-200' },
    { id: 9, color: 'bg-gray-200' },
    { id: 10, color: 'bg-teal-200' },
    { id: 11, color: 'bg-cyan-200' },
    { id: 12, color: 'bg-rose-200' },
    { id: 13, color: 'bg-amber-200' },
    { id: 14, color: 'bg-lime-200' },
    { id: 15, color: 'bg-emerald-200' },
];

export default function ProfileImageModal({
    isOpen,
    onClose,
    currentImage,
    onSave,
}: ProfileImageModalProps) {
    const [selectedAvatar, setSelectedAvatar] = useState<number | null>(null);
    const [previewImage, setPreviewImage] = useState<string | undefined>(currentImage);
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImage(reader.result as string);
                setSelectedAvatar(null);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAvatarSelect = (avatarId: number, color: string) => {
        setSelectedAvatar(avatarId);
        // 아바타 선택 시 색상을 임시 이미지로 설정 (실제 구현에서는 아바타 이미지 URL 사용)
        setPreviewImage(color);
    };

    const handleSave = () => {
        if (previewImage) {
            onSave(previewImage);
        }
        onClose();
    };

    const handleCameraClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-200 rounded-xl w-80 overflow-hidden shadow-xl">
                {/* 닫기 버튼 */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-1 hover:bg-gray-300 rounded-full"
                    aria-label="닫기"
                >
                    <X className="w-5 h-5 text-gray-600" />
                </button>

                {/* 카메라 미리 보기 영역 */}
                <div
                    className="bg-white m-4 mb-2 rounded-lg h-40 flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={handleCameraClick}
                >
                    {previewImage && !previewImage.startsWith('bg-') ? (
                        <img src={previewImage} alt="미리보기" className="w-full h-full object-cover rounded-lg" />
                    ) : (
                        <div className="text-center">
                            <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-gray-500 text-sm">카메라 미리 보기</p>
                        </div>
                    )}
                </div>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                />

                {/* 아바타 선택 그리드 */}
                <div className="px-4 py-2">
                    <div className="grid grid-cols-5 gap-2">
                        {avatarOptions.map((avatar) => (
                            <button
                                key={avatar.id}
                                onClick={() => handleAvatarSelect(avatar.id, avatar.color)}
                                className={`w-10 h-10 rounded-full ${avatar.color} transition-all ${selectedAvatar === avatar.id
                                        ? 'ring-2 ring-indigo-500 ring-offset-2'
                                        : 'hover:scale-110'
                                    }`}
                                aria-label={`아바타 ${avatar.id}`}
                            />
                        ))}
                    </div>
                </div>

                {/* 버튼 영역 */}
                <div className="flex justify-end gap-2 p-4 pt-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-gray-600"
                        onClick={onClose}
                    >
                        취소하기
                    </Button>
                    <Button
                        variant="default"
                        size="sm"
                        className="text-xs bg-gray-700 hover:bg-gray-800"
                        onClick={handleSave}
                    >
                        수정 완료
                    </Button>
                </div>
            </div>
        </div>
    );
}
