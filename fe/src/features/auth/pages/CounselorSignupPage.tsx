import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { checkCounselorCert, signupCounselor, getCurrentUser } from '@/features/auth/api/authApi';
import { useAuthStore } from '@/features/auth/store/authStore';
import { CheckCircle2, Home, User, CreditCard, BadgeCheck, Camera, ImagePlus } from 'lucide-react';
import mainBg from '@/assets/main-bg.jpg';
import { ConfirmModal } from '@/components/common/ConfirmModal';

const formSchema = z.object({
    name: z.string().min(2, "이름을 입력해주세요.").max(10, "이름은 10글자 이내여야 합니다."),
    nickname: z.string().min(2, "닉네임을 입력해주세요.").max(10, "닉네임은 10글자 이내여야 합니다."),
    qualificationCode: z.string().min(1, "자격증 정보를 입력해주세요."),
    certNumber: z.string().length(8, "자격증 번호는 8자리 숫자여야 합니다."),
});

export default function CounselorSignupPage() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const handleConfirmSuccess = () => {
        setShowSuccessModal(false);
        navigate('/counselor');
    };

    // Verification State
    const [isVerifying, setIsVerifying] = useState(false);
    const [isVerified, setIsVerified] = useState(false);

    // Image Upload State
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            nickname: "",
            qualificationCode: "",
            certNumber: "",
        },
    });

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type (optional)
            if (!file.type.startsWith('image/')) {
                alert('이미지 파일만 업로드 가능합니다.');
                return;
            }
            // Validate size (e.g., 20MB)
            if (file.size > 20 * 1024 * 1024) {
                alert('이미지 크기는 20MB 이하여야 합니다.');
                return;
            }

            setSelectedImage(file);
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const handleVerifyCert = async () => {
        const number = form.getValues('certNumber');
        if (number.length !== 8) {
            form.setError('certNumber', { message: '8자리 숫자를 입력해주세요.' });
            return;
        }

        setIsVerifying(true);
        try {
            const isValid = await checkCounselorCert(number);
            setIsVerified(isValid);
            if (!isValid) {
                form.setError('certNumber', { message: '유효하지 않은 자격증 번호입니다.' });
            }
        } finally {
            setIsVerifying(false);
        }
    };

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        if (!isVerified) {
            alert('자격증 번호 인증을 완료해주세요.');
            return;
        }

        setIsLoading(true);
        try {
            // Map form data to API format
            const apiData = {
                name: values.name || undefined,
                nickname: values.nickname || undefined,
                qualificationCode: values.qualificationCode,
            };

            // Call signup API
            // Call signup API
            await signupCounselor(apiData, selectedImage);

            // Fetch updated user info (role should now be COUNSELOR)
            const user = await getCurrentUser();

            // Update auth store with new user info
            useAuthStore.getState().login(null, user);

            // Success - navigate to counselor dashboard
            setShowSuccessModal(true);
            // navigate('/counselor'); // Moved to modal confirm handler
        } catch (error: any) {
            console.error('Signup error:', error);

            // Handle specific error codes
            if (error.response?.status === 400) {
                alert('입력 정보를 확인해주세요.');
            } else if (error.response?.status === 401) {
                alert('인증이 만료되었습니다. 다시 로그인해주세요.');
                navigate('/auth/login');
            } else if (error.response?.status === 403) {
                alert('이미 가입된 사용자입니다.');
                navigate('/counselor');
            } else if (error.response?.status === 404) {
                alert('사용자 정보를 찾을 수 없습니다.');
                navigate('/auth/login');
            } else {
                alert('회원가입 중 오류가 발생했습니다. 다시 시도해주세요.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex flex-col relative overflow-hidden font-[Pretendard]">
            {/* Background Image & Overlay */}
            <div className="fixed inset-0 z-0">
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
                    style={{ backgroundImage: `url(${mainBg})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md" />
            </div>

            <div className="relative z-10 flex flex-col min-h-screen">
                {/* Home Navigation */}
                <div className="absolute top-6 right-6 z-20">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                            // Clear all auth data when going home
                            localStorage.removeItem('auth-storage');
                            localStorage.removeItem('accessToken');
                            navigate('/');
                        }}
                        className="rounded-full bg-white/50 hover:bg-white text-[#03346C] shadow-sm backdrop-blur-sm transition-all duration-300 hover:scale-105"
                        aria-label="홈으로 돌아가기"
                    >
                        <Home className="h-6 w-6" />
                    </Button>
                </div>

                <div className="flex-1 flex items-center justify-center p-4 py-20">
                    <Card className="w-full max-w-lg bg-white/75 backdrop-blur-2xl border border-white/80 rounded-[40px] shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] animate-in fade-in-up duration-700">
                        <CardHeader className="text-center pb-8 pt-10">
                            <CardTitle className="text-3xl font-black text-[#03346C] mb-2" style={{ fontFamily: "'Jua', sans-serif" }}>
                                상담사 회원가입
                            </CardTitle>
                            <CardDescription className="text-[#5A8AB2] font-semibold text-base">
                                전문 상담사로 활동하기 위해 필수 정보를 입력해주세요.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-8 pb-12 sm:px-12">
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                                    {/* 0. 프로필 이미지 업로드 */}
                                    <div className="flex flex-col items-center mb-6">
                                        <div
                                            className="relative w-32 h-32 rounded-full bg-white border-4 border-white shadow-lg overflow-hidden cursor-pointer group"
                                            onClick={triggerFileInput}
                                        >
                                            {previewUrl ? (
                                                <img src={previewUrl} alt="Profile Preview" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-300">
                                                    <User className="w-16 h-16" />
                                                </div>
                                            )}

                                            {/* Hover Overlay */}
                                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                                <Camera className="w-8 h-8 text-white" />
                                            </div>
                                        </div>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            className="hidden"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />
                                        <button
                                            type="button"
                                            onClick={triggerFileInput}
                                            className="mt-3 flex items-center gap-1.5 text-sm font-bold text-[#5A8AB2] hover:text-[#03346C] transition-colors"
                                        >
                                            <ImagePlus className="w-4 h-4" />
                                            프로필 사진 {previewUrl ? '변경' : '추가'}
                                        </button>
                                    </div>

                                    {/* 1. 이름 */}
                                    <FormField
                                        control={form.control}
                                        name="name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="flex items-center gap-1.5 text-xs font-black text-[#5A8AB2] ml-1 uppercase tracking-wide">
                                                    <User className="w-3 h-3" /> 실명 <span className="text-red-500">*</span>
                                                </FormLabel>
                                                <FormControl>
                                                    <Input placeholder="홍길동" {...field} className="h-12 bg-white/60 border border-[#03346C]/10 rounded-2xl px-5 text-[#03346C] placeholder-[#5A8AB2]/40 focus:ring-2 focus:ring-[#5A8AB2] focus:bg-white transition-all font-bold text-lg" style={{ fontFamily: "'Jua', sans-serif" }} />
                                                </FormControl>
                                                <FormMessage className="ml-1 mt-1 text-red-500 font-bold" />
                                            </FormItem>
                                        )}
                                    />

                                    {/* 2. 닉네임 (필수) */}
                                    <FormField
                                        control={form.control}
                                        name="nickname"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="flex items-center gap-1.5 text-xs font-black text-[#5A8AB2] ml-1 uppercase tracking-wide">
                                                    <User className="w-3 h-3" /> 닉네임 <span className="text-red-500">*</span>
                                                </FormLabel>
                                                <FormControl>
                                                    <Input placeholder="사용할 닉네임" {...field} className="h-12 bg-white/60 border border-[#03346C]/10 rounded-2xl px-5 text-[#03346C] placeholder-[#5A8AB2]/40 focus:ring-2 focus:ring-[#5A8AB2] focus:bg-white transition-all font-bold text-lg" style={{ fontFamily: "'Jua', sans-serif" }} />
                                                </FormControl>
                                                <FormMessage className="ml-1 mt-1 text-red-500 font-bold" />
                                            </FormItem>
                                        )}
                                    />

                                    {/* 3. 자격 정보 입력 (저장용) */}
                                    <FormField
                                        control={form.control}
                                        name="qualificationCode"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="flex items-center gap-1.5 text-xs font-black text-[#5A8AB2] ml-1 uppercase tracking-wide">
                                                    <CreditCard className="w-3 h-3" /> 보유 자격증 <span className="text-red-500">*</span>
                                                </FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="자격증 명칭, 급수 입력"
                                                        {...field}
                                                        className="h-12 bg-white/60 border border-[#03346C]/10 rounded-2xl px-5 text-[#03346C] placeholder-[#5A8AB2]/40 focus:ring-2 focus:ring-[#5A8AB2] focus:bg-white transition-all font-bold text-lg"
                                                        style={{ fontFamily: "'Jua', sans-serif" }}
                                                    />
                                                </FormControl>
                                                <FormDescription className="text-[#5A8AB2]/70 text-xs ml-1">
                                                    예: 청소년 상담사 1급, 임상심리사 2급 등
                                                </FormDescription>
                                                <FormMessage className="ml-1 mt-1 text-red-500 font-bold" />
                                            </FormItem>
                                        )}
                                    />

                                    {/* 4. 자격 번호 인증 (검증용) */}
                                    <FormField
                                        control={form.control}
                                        name="certNumber"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="flex items-center gap-1.5 text-xs font-black text-[#5A8AB2] ml-1 uppercase tracking-wide">
                                                    <BadgeCheck className="w-3 h-3" /> 자격 인증 번호 (8자리) <span className="text-red-500">*</span>
                                                </FormLabel>
                                                <div className="flex gap-2">
                                                    <FormControl>
                                                        <Input
                                                            placeholder="12345678"
                                                            {...field}
                                                            className="h-12 bg-white/60 border border-[#03346C]/10 rounded-2xl px-5 text-[#03346C] placeholder-[#5A8AB2]/40 focus:ring-2 focus:ring-[#5A8AB2] focus:bg-white transition-all font-bold text-lg flex-1 tracking-widest"
                                                            style={{ fontFamily: "'Jua', sans-serif" }}
                                                            onChange={(e) => {
                                                                const value = e.target.value;
                                                                field.onChange(e);
                                                                setIsVerified(false);

                                                                // Real-time validation for length
                                                                if (value.length > 8) {
                                                                    form.setError('certNumber', {
                                                                        type: 'manual',
                                                                        message: '자격증 번호는 8자리여야 합니다.'
                                                                    });
                                                                } else if (value.length === 8) {
                                                                    // Clear error only if it was indeed 8 (let Zod handle other errors if needed, but here we specifically clear constraints)
                                                                    // Actually clearing errors might clear 'required' error too, but value is present so it's fine.
                                                                    // We should check if there are other errors? No, this is specific to length.
                                                                    form.clearErrors('certNumber');
                                                                }
                                                            }}
                                                        />
                                                    </FormControl>
                                                    <Button
                                                        type="button"
                                                        className={`h-12 px-6 rounded-2xl font-black transition-all duration-300 ${isVerified
                                                            ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-200'
                                                            : 'bg-[#5A8AB2] hover:bg-[#03346C] text-white'
                                                            }`}
                                                        style={{ fontFamily: "'Jua', sans-serif" }}
                                                        onClick={handleVerifyCert}
                                                        disabled={isVerifying || isVerified}
                                                    >
                                                        {isVerifying ? '확인 중...' : isVerified ? '인증 완료' : '인증하기'}
                                                    </Button>
                                                </div>
                                                <FormDescription className="text-[#5A8AB2]/70 text-xs ml-1">
                                                    상담사 자격증 확인을 위해 8자리 인증 번호를 입력해주세요.
                                                </FormDescription>
                                                {isVerified && (
                                                    <div className="text-emerald-600 font-bold text-sm flex items-center gap-1 mt-2 ml-1 animate-in fade-in slide-in-from-left-2">
                                                        <CheckCircle2 className="w-4 h-4" />
                                                        인증되었습니다.
                                                    </div>
                                                )}
                                                <FormMessage className="ml-1 mt-1 text-red-500 font-bold" />
                                            </FormItem>
                                        )}
                                    />

                                    <Button
                                        type="submit"
                                        className="w-full text-xl h-14 mt-8 rounded-2xl bg-[#03346C] text-white hover:bg-[#0455A8] font-black shadow-[0_10px_30px_rgba(3,52,108,0.3)] hover:shadow-[0_15px_40px_rgba(3,52,108,0.4)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                        style={{ fontFamily: "'Jua', sans-serif" }}
                                        disabled={isLoading || !isVerified}
                                    >
                                        {isLoading ? "가입 처리중..." : "가입하기"}
                                    </Button>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>
                </div>
            </div>
            <ConfirmModal
                isOpen={showSuccessModal}
                onClose={() => { }}
                onConfirm={handleConfirmSuccess}
                title="회원가입 완료"
                description="상담사 회원가입이 완료되었습니다!"
                confirmText="확인"
                showCancel={false}
            />
        </div>
    );
}
