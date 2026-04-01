import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { signupYouth, getCurrentUser } from '@/features/auth/api/authApi';
import { useAuthStore } from '@/features/auth/store/authStore';
import { Home, User, Calendar, Smile } from 'lucide-react'; // Added icons
import mainBg from '@/assets/main-bg.jpg'; // Import background
import { ConfirmModal } from '@/components/common/ConfirmModal';

// Validation Schema
const formSchema = z.object({
    nickname: z.string().min(2, { message: "닉네임은 2글자 이상이어야 합니다." }).max(10, { message: "닉네임은 10글자 이내여야 합니다." }),
    gender: z.enum(["MALE", "FEMALE"]).optional(),
    birthDate: z.string().optional().refine((val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val), {
        message: "생년월일을 올바르게 입력해주세요.",
    }),
    categories: z.array(z.string()).optional(),
    // avatar: Removed from schema validation (handled internally)
});

const WORRY_CATEGORIES = [
    { id: "academic", label: "학업/진로" },
    { id: "relationship", label: "대인관계" },
    { id: "family", label: "가족" },
    { id: "emotion", label: "정서" },
    { id: "personality", label: "성격" },
    { id: "school", label: "학교 적응" },
    { id: "addiction", label: "중독/습관" },
    { id: "internet", label: "인터넷 사용" },
    { id: "sexuality", label: "성 관련" },
    { id: "delinquency", label: "비행" },
    { id: "labor", label: "노동" },
    { id: "other", label: "기타" },
];


export default function YouthSignupPage() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const handleConfirmSuccess = () => {
        setShowSuccessModal(false);
        navigate('/youth');
    };

    // ✅ 인증 상태 유지 (회원가입 API 호출에 필요)

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            nickname: "",
            categories: [], // multi-select
            // avatar: "bg-green-500", // Not used in UI
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsLoading(true);
        try {
            // Import mappers
            const { CATEGORY_MAP, GENDER_MAP, calculateAge } = await import('@/features/auth/utils/signupMappers');

            // Map form data to API format
            const apiData: any = {
                avatarId: 1, // HARDCODED AVATAR ID
                nickname: values.nickname || undefined,
            };

            // Add optional fields
            if (values.birthDate) {
                apiData.birth = values.birthDate;
                apiData.age = calculateAge(values.birthDate);
            }

            if (values.gender) {
                apiData.gender = GENDER_MAP[values.gender];
            }

            // ✅ Map first category (backend accepts single category)
            // 카테고리를 선택하지 않으면 null, "기타" 선택 시만 OTHERS
            if (values.categories && values.categories.length > 0) {
                apiData.category = CATEGORY_MAP[values.categories[0]] || null;
            } else {
                apiData.category = null; // 선택 안 함
            }

            // Call signup API
            // Call signup API
            await signupYouth(apiData);


            // Fetch updated user info (role should now be YOUTH)
            console.log('🔵 [Youth Signup] Fetching updated user info...');
            const user = await getCurrentUser();
            console.log('✅ [Youth Signup] User info received:', user);

            // Update auth store with new user info
            useAuthStore.getState().login(null, user);
            console.log('✅ [Youth Signup] Auth store updated');
            console.log('🔵 [Youth Signup] Current auth state:', useAuthStore.getState());

            // Success - navigate to youth dashboard
            // alert('회원가입이 완료되었습니다!');
            console.log('🔵 [Youth Signup] Showing success modal');
            // navigate('/youth');
            setShowSuccessModal(true);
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
                navigate('/youth');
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
            {/* Background Image & Overlay matching other premium pages */}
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
                    <Card className="w-full max-w-2xl bg-white/75 backdrop-blur-2xl border border-white/80 rounded-[40px] shadow-[0_30px_70px_0_rgba(31,38,135,0.15)] animate-in fade-in-up duration-700">
                        <CardHeader className="text-center pb-8 pt-10">
                            <CardTitle className="text-3xl font-black text-[#03346C] mb-2" style={{ fontFamily: "'Jua', sans-serif" }}>
                                청소년 회원가입
                            </CardTitle>
                            <CardDescription className="text-[#5A8AB2] font-semibold text-base">
                                추가 정보를 입력하고 곁 서비스를 시작해보세요
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-8 pb-12 sm:px-12">
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* 1. 닉네임 (필수) */}
                                        <FormField
                                            control={form.control}
                                            name="nickname"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="flex items-center gap-1.5 text-xs font-black text-[#5A8AB2] ml-1 uppercase tracking-wide">
                                                        <User className="w-3 h-3" /> 닉네임 <span className="text-red-500">*</span>
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="사용할 닉네임을 입력하세요" {...field} className="h-12 bg-white/60 border border-[#03346C]/10 rounded-2xl px-5 text-[#03346C] placeholder-[#5A8AB2]/40 focus:ring-2 focus:ring-[#5A8AB2] focus:bg-white transition-all font-bold text-lg" style={{ fontFamily: "'Jua', sans-serif" }} />
                                                    </FormControl>
                                                    <FormMessage className="ml-1 mt-1 text-red-500 font-bold" />
                                                </FormItem>
                                            )}
                                        />

                                        {/* 2. 생년월일 (선택) */}
                                        <FormField
                                            control={form.control}
                                            name="birthDate"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="flex items-center gap-1.5 text-xs font-black text-[#5A8AB2] ml-1 uppercase tracking-wide">
                                                        <Calendar className="w-3 h-3" /> 생년월일 <span className="text-[#5A8AB2]/50 font-bold ml-1 text-[10px]">(선택)</span>
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            type="date"
                                                            {...field}
                                                            value={field.value || ''}
                                                            className="h-12 bg-white/60 border border-[#03346C]/10 rounded-2xl px-5 text-[#03346C] focus:ring-2 focus:ring-[#5A8AB2] focus:bg-white transition-all font-bold text-lg w-full block"
                                                            style={{ fontFamily: "'Jua', sans-serif" }}
                                                        />
                                                    </FormControl>
                                                    <FormMessage className="ml-1 mt-1 text-red-500 font-bold" />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    {/* 3. 성별 (선택) */}
                                    <FormField
                                        control={form.control}
                                        name="gender"
                                        render={({ field }) => (
                                            <FormItem className="space-y-4">
                                                <FormLabel className="flex items-center gap-1.5 text-xs font-black text-[#5A8AB2] ml-1 uppercase tracking-wide">
                                                    성별 <span className="text-[#5A8AB2]/50 font-bold ml-1 text-[10px]">(선택)</span>
                                                </FormLabel>
                                                <FormControl>
                                                    <RadioGroup
                                                        onValueChange={field.onChange}
                                                        defaultValue={field.value}
                                                        className="flex gap-4"
                                                    >
                                                        <FormItem className="flex-1">
                                                            <FormControl>
                                                                <div className="relative">
                                                                    <RadioGroupItem value="MALE" id="male" className="peer sr-only" />
                                                                    <label
                                                                        htmlFor="male"
                                                                        className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-[#03346C]/10 bg-white/40 cursor-pointer peer-data-[state=checked]:border-[#213555] peer-data-[state=checked]:bg-[#213555] peer-data-[state=checked]:text-white transition-all hover:bg-white/60 text-[#5A8AB2] font-black h-14"
                                                                        style={{ fontFamily: "'Jua', sans-serif" }}
                                                                    >
                                                                        남성
                                                                    </label>
                                                                </div>
                                                            </FormControl>
                                                        </FormItem>
                                                        <FormItem className="flex-1">
                                                            <FormControl>
                                                                <div className="relative">
                                                                    <RadioGroupItem value="FEMALE" id="female" className="peer sr-only" />
                                                                    <label
                                                                        htmlFor="female"
                                                                        className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-[#03346C]/10 bg-white/40 cursor-pointer peer-data-[state=checked]:border-[#213555] peer-data-[state=checked]:bg-[#213555] peer-data-[state=checked]:text-white transition-all hover:bg-white/60 text-[#5A8AB2] font-black h-14"
                                                                        style={{ fontFamily: "'Jua', sans-serif" }}
                                                                    >
                                                                        여성
                                                                    </label>
                                                                </div>
                                                            </FormControl>
                                                        </FormItem>
                                                    </RadioGroup>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {/* 4. 고민 카테고리 (선택) */}
                                    <FormField
                                        control={form.control}
                                        name="categories"
                                        render={() => (
                                            <FormItem>
                                                <div className="mb-4">
                                                    <FormLabel className="flex items-center gap-1.5 text-xs font-black text-[#5A8AB2] ml-1 uppercase tracking-wide mb-1">
                                                        <Smile className="w-3 h-3" /> 관심 있는 고민 키워드 <span className="text-[#5A8AB2]/50 font-bold ml-1 text-[10px]">(선택)</span>
                                                    </FormLabel>
                                                    <CardDescription className="text-[#03346C]/60 font-medium text-sm">
                                                        어떤 고민이 있으신가요? (하나만 선택 가능)
                                                    </CardDescription>
                                                </div>
                                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                                    {WORRY_CATEGORIES.map((item) => (
                                                        <FormField
                                                            key={item.id}
                                                            control={form.control}
                                                            name="categories"
                                                            render={({ field }) => {
                                                                return (
                                                                    <FormItem
                                                                        key={item.id}
                                                                        className="flex flex-row items-center space-x-0"
                                                                    >
                                                                        <FormControl>
                                                                            <Checkbox
                                                                                checked={field.value?.includes(item.id)}
                                                                                onCheckedChange={(checked) => {
                                                                                    return checked
                                                                                        ? field.onChange([item.id])
                                                                                        : field.onChange([]);
                                                                                }}
                                                                                className="peer sr-only"
                                                                                id={item.id}
                                                                            />
                                                                        </FormControl>
                                                                        <FormLabel
                                                                            htmlFor={item.id}
                                                                            className="cursor-pointer w-full p-3 rounded-2xl border border-[#03346C]/10 bg-white/40 text-[#03346C]/70 font-bold text-center hover:bg-white/60 peer-data-[state=checked]:bg-[#5A8AB2] peer-data-[state=checked]:text-white peer-data-[state=checked]:border-transparent transition-all duration-200"
                                                                            style={{ fontFamily: "'Jua', sans-serif" }}
                                                                        >
                                                                            {item.label}
                                                                        </FormLabel>
                                                                    </FormItem>
                                                                );
                                                            }}
                                                        />
                                                    ))}
                                                </div>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <Button
                                        type="submit"
                                        className="w-full text-xl h-16 mt-8 rounded-2xl bg-[#03346C] text-white hover:bg-[#0455A8] font-black shadow-[0_10px_30px_rgba(3,52,108,0.3)] hover:shadow-[0_15px_40px_rgba(3,52,108,0.4)] transition-all duration-300"
                                        style={{ fontFamily: "'Jua', sans-serif" }}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? "가입 처리중..." : "회원가입 완료"}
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
                description="회원가입이 완료되었습니다!"
                confirmText="확인"
                showCancel={false}
            />
        </div>
    );
}
