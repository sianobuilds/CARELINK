import Link from "next/link";
import {
  Building2, HeartHandshake, Stethoscope, ShieldCheck,
  ArrowUpRight, Network
} from "lucide-react";

const portals = [
  {
    href: "/carelink",
    code: "01 / CENTER",
    title: "방문간호센터",
    subtitle: "센터장 · 운영 관리자",
    description: "환자 등록, 간호 인력 관리, 매칭 승인, 방문 일정, 현장 기록 및 센터 운영을 통합 관리합니다.",
    icon: Building2,
    tone: "olive",
    features: ["환자·보호자 관리", "간호사 매칭 및 배정", "방문·기록·정산"],
  },
  {
    href: "/guardian",
    code: "02 / FAMILY",
    title: "환자 · 보호자",
    subtitle: "서비스 이용자",
    description: "어르신 정보를 관리하고 전문 분야와 지역에 맞는 방문간호 서비스를 신청합니다.",
    icon: HeartHandshake,
    tone: "clay",
    features: ["어르신 등록", "간호 서비스 신청", "신청 및 방문 내역"],
  },
  {
    href: "/nurse-portal",
    code: "03 / NURSE",
    title: "간호사",
    subtitle: "소속 간호사 · 구직 간호사",
    description: "전문 분야와 자격 정보를 관리하고 채용 기회, 매칭 제안 및 방문 업무를 확인합니다.",
    icon: Stethoscope,
    tone: "blue",
    features: ["전문 프로필 및 자격", "채용 지원", "배정·방문 업무"],
  },
  {
    href: "/admin",
    code: "04 / PLATFORM",
    title: "플랫폼 운영자",
    subtitle: "슈퍼 관리자",
    description: "플랫폼 전체 센터와 회원, 구독 및 운영 현황을 관리합니다.",
    icon: ShieldCheck,
    tone: "violet",
    features: ["센터 승인 및 관리", "구독·요금제", "플랫폼 운영 분석"],
  },
];

export default function Home() {
  return (
    <main className="portal-home">
      <div className="portal-wrap">
        <header className="portal-header">
          <div className="portal-brand">
            <span className="portal-brand-mark"><Network size={20}/></span>
            <span><b>carelink<span>.</span></b><small>VISITING CARE PLATFORM</small></span>
          </div>
          <span className="portal-version">MULTI-ROLE DEMO · 2026</span>
        </header>

        <section className="portal-intro">
          <p className="portal-eyebrow">ONE PLATFORM, FOUR EXPERIENCES</p>
          <h1>돌봄을 연결하는<br/><em>새로운 방문간호 플랫폼</em></h1>
          <p className="portal-lead">
            이용 목적에 따라 서비스를 선택하세요. 각 사용자 영역은 서로 다른 권한과 업무 흐름으로 운영됩니다.
          </p>
        </section>

        <section className="portal-grid" aria-label="CARELINK 사용자 서비스 선택">
          {portals.map((portal) => {
            const Icon = portal.icon;
            return (
              <Link className={`portal-card ${portal.tone}`} href={portal.href} key={portal.href}>
                <div className="portal-card-top">
                  <span className="portal-icon"><Icon size={23}/></span>
                  <span className="portal-code">{portal.code}</span>
                </div>
                <div className="portal-card-heading">
                  <h2>{portal.title}</h2>
                  <p>{portal.subtitle}</p>
                </div>
                <p className="portal-description">{portal.description}</p>
                <ul>{portal.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
                <div className="portal-enter">서비스 입장 <ArrowUpRight size={17}/></div>
              </Link>
            );
          })}
        </section>

        <footer className="portal-footer">
          <span>CARELINK · VISITING CARE ECOSYSTEM</span>
          <span>본 데모는 업무 흐름 검토를 위한 시연용 환경입니다.</span>
        </footer>
      </div>
    </main>
  );
}
