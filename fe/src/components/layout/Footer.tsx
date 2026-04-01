import { useState } from 'react';
import { X } from 'lucide-react';
import logo from '@/assets/gyeot_logo_colored.png';

type ModalType = '이용가이드' | '정보수집거부' | '운영진피드백' | null;

const modalContents: Record<Exclude<ModalType, null>, { title: string; content: React.ReactNode }> = {
    '이용가이드': {
        title: '이용가이드 (영상)',
        content: (
            <div className="text-center">
                <p className="text-[#141826]/80 mb-4 drop-shadow-sm">서비스 이용 방법을 안내하는 영상입니다.</p>
                {/* TODO: 실제 영상 URL로 교체 */}
                <div className="aspect-video bg-[#D9B4C1]/20 rounded-lg flex items-center justify-center drop-shadow-sm">
                    <p className="text-[#141826]/60 drop-shadow-sm">영상 준비 중</p>
                </div>
            </div>
        ),
    },
    '정보수집거부': {
        title: '정보수집거부',
        content: (
            <div className="text-[#141826]/80 space-y-4 drop-shadow-sm">
                <p>
                    본 서비스는 이용자의 개인정보를 소중히 여기며, 관련 법령에 따라 개인정보를 보호하고 있습니다.
                </p>
                <p>
                    정보수집에 동의하지 않으실 경우, 서비스 이용이 제한될 수 있습니다.
                    자세한 사항은 개인정보처리방침을 참고해 주세요.
                </p>
                <p>
                    정보수집 거부 관련 문의: support@gyeot.kr
                </p>
            </div>
        ),
    },
    '운영진피드백': {
        title: '운영진 피드백',
        content: (
            <div className="text-[#141826]/80 space-y-4 drop-shadow-sm">
                <p>
                    서비스 개선을 위한 의견을 보내주세요!
                </p>
                <p>
                    피드백 접수 이메일: feedback@gyeot.kr
                </p>
                <p className="text-sm text-[#141826]/60 drop-shadow-sm">
                    소중한 의견은 더 나은 서비스를 만드는 데 활용됩니다.
                </p>
            </div>
        ),
    },
};

export default function Footer() {
    const [openModal, setOpenModal] = useState<ModalType>(null);

    const handleOpenModal = (type: ModalType) => {
        setOpenModal(type);
    };

    const handleCloseModal = () => {
        setOpenModal(null);
    };

    return (
        <>
            <footer className="bg-[#F8F8F8] py-4 px-12 border-t border-black/5">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center gap-6">
                        {/* 로고 */}
                        <img src={logo} alt="곁 로고" className="h-12 w-auto" />

                        <div className="flex flex-col gap-1">
                            {/* 버튼들 */}
                            <div className="flex gap-4">
                                <button
                                    onClick={() => handleOpenModal('이용가이드')}
                                    className="text-[11px] text-black/60 hover:text-black transition-colors"
                                >
                                    이용가이드(영상)
                                </button>
                                <span className="text-black/10 text-[11px]">|</span>
                                <button
                                    onClick={() => handleOpenModal('정보수집거부')}
                                    className="text-[11px] text-black/60 hover:text-black transition-colors"
                                >
                                    정보수집거부
                                </button>
                                <span className="text-black/10 text-[11px]">|</span>
                                <button
                                    onClick={() => handleOpenModal('운영진피드백')}
                                    className="text-[11px] text-black/60 hover:text-black transition-colors"
                                >
                                    운영진피드백
                                </button>
                            </div>

                            {/* 운영 정보 */}
                            <div className="text-[10px] text-black/30 flex gap-3">
                                <p>운영 : 곁; (14th 공통 A308)</p>
                                <p>지원 : SSAFY</p>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>

            {/* 모달 */}
            {openModal && (
                <div
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
                    onClick={handleCloseModal}
                >
                    <div
                        className="bg-[#D9B4C1]/70 rounded-xl p-6 max-w-lg w-full mx-4 shadow-2xl"
                        style={{ boxShadow: '0 0 20px rgba(217, 180, 193, 0.5)' }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* 모달 헤더 */}
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-[#141826] drop-shadow-sm">
                                {modalContents[openModal].title}
                            </h2>
                            <button
                                onClick={handleCloseModal}
                                className="p-1 rounded-full hover:bg-[#D9B4C1]/20 transition-colors"
                                aria-label="닫기"
                            >
                                <X className="w-6 h-6 text-[#141826]" />
                            </button>
                        </div>

                        {/* 모달 내용 */}
                        <div className="mb-6 text-[#141826]/80 drop-shadow-sm">
                            {modalContents[openModal].content}
                        </div>

                        {/* 닫기 버튼 */}
                        <div className="flex justify-center">
                            <button
                                onClick={handleCloseModal}
                                className="px-6 py-2 bg-[#141826] hover:bg-[#141826]/80 text-[#D9B4C1] rounded-lg transition-colors drop-shadow-sm"
                            >
                                닫기
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
