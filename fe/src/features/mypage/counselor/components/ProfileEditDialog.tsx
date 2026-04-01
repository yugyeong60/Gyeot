import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateProfile } from '@/features/mypage/api/mypageApi';
import type { Profile } from '@/types/counselor';

interface ProfileEditDialogProps {
    profile: Profile;
    onSave: (newProfile: Profile) => void;
    children: React.ReactNode;
}

export default function ProfileEditDialog({ profile, onSave, children }: ProfileEditDialogProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [name, setName] = useState(profile.name);
    // const [imageUrl, setImageUrl] = useState(profile.imageUrl); // 이미지 수정은 추후 구현

    const handleSave = async () => {
        // Mock save
        const newProfile = { ...profile, name };
        await updateProfile(newProfile);
        onSave(newProfile);
        setIsOpen(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-zinc-900 border-zinc-800 text-white">
                <DialogHeader>
                    <DialogTitle className="text-white">프로필 수정</DialogTitle>
                    <DialogDescription className="text-zinc-400">
                        상담사 프로필 정보를 수정합니다.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right text-white">
                            별명
                        </Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="col-span-3 bg-zinc-800 border-zinc-700 text-white focus-visible:ring-zinc-600"
                        />
                    </div>
                    {/* 이미지 수정 UI는 나중에 */}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)} className="bg-zinc-800 border-zinc-700 text-white hover:bg-zinc-700 hover:text-white border-0">취소</Button>
                    <Button type="submit" onClick={handleSave} className="bg-white text-black hover:bg-gray-200">수정 완료</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
