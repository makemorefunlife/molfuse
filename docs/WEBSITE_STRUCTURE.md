# 웹사이트 구조

이 문서는 ADDCOW 웹사이트의 전체 구조를 시각적으로 설명합니다.

## 페이지 라우팅 구조

```mermaid
flowchart TD
    subgraph public [Public Routes]
        Root["/"]
        SignIn["/sign-in"]
        SignUp["/sign-up"]
        SSOCallback["/sign-in/sso-callback"]
    end

    subgraph protected [Protected Routes - 로그인 필요]
        Home["/home"]
        Settings["/settings"]
        Upload["/upload"]
        UserProfile["/user-profile"]
    end

    subgraph admin [Admin Routes - 관리자 권한 필요]
        AdminDashboard["/admin"]
        AdminUsers["/admin/users"]
        AdminSettings["/admin/settings"]
    end

    subgraph mvp [MVP Mode Route]
        AddCow["/addcow"]
    end

    Root -->|비로그인| LandingPage[랜딩 페이지]
    Root -->|로그인| Home
    
    SignIn --> SSOCallback
    SSOCallback --> Home
    SignUp --> Home
    
    Home --> Settings
    Home --> Upload
    Home --> UserProfile
    
    AdminDashboard --> AdminUsers
    AdminDashboard --> AdminSettings
```

## 컴포넌트 계층 구조

```mermaid
flowchart TD
    subgraph layout [Layout Components]
        RootLayout["RootLayout
        ClerkProvider, GA4/GTM"]
        AdminLayout["AdminLayout
        권한 확인"]
    end

    subgraph pages [Page Components]
        subgraph landing [랜딩 페이지]
            HomeClient["HomeClient
            Orb 애니메이션"]
            HeroSection["HeroSection
            이메일 수집"]
            FeaturesSection["FeaturesSection
            기능 소개"]
        end

        subgraph user [사용자 페이지]
            HomePage["HomePage
            Dock UI"]
            SettingsPage["SettingsPage
            프로필, Dock, Google Drive"]
            UploadPage["UploadPage
            파일 업로드"]
        end

        subgraph adminPages [관리자 페이지]
            Dashboard["Dashboard
            통계, 차트"]
            UsersPage["UsersPage
            사용자 관리"]
            AdminSettingsPage["AdminSettingsPage
            사이트 설정"]
        end
    end

    RootLayout --> HomeClient
    RootLayout --> HomePage
    RootLayout --> AdminLayout
    AdminLayout --> Dashboard

    HomeClient --> HeroSection
    HomeClient --> FeaturesSection
```

## API 엔드포인트 구조

```mermaid
flowchart LR
    subgraph publicAPI [Public API]
        Submissions["POST /api/submissions
        이메일 제출"]
        WaitlistCount["GET /api/waitlist/count
        대기자 수"]
        Contact["POST /api/contact
        문의하기"]
    end

    subgraph authAPI [Auth API]
        GoogleAuth["GET /api/auth/google
        OAuth 시작"]
        GoogleCallback["GET /api/auth/google/callback
        OAuth 콜백"]
        GoogleDisconnect["POST /api/auth/google/disconnect
        연결 해제"]
    end

    subgraph driveAPI [Drive API]
        DriveStatus["GET /api/drive/status
        연결 상태"]
        DriveFiles["GET /api/drive/files
        파일 목록"]
    end

    subgraph adminAPI [Admin API]
        AdminCheck["GET /api/admin/check
        권한 확인"]
        AdminUsers["GET/POST /api/admin/users
        사용자 관리"]
        AdminUserById["DELETE /api/admin/users/id
        사용자 삭제"]
        AdminExport["GET /api/admin/export
        데이터 내보내기"]
        AdminSettings["GET/POST /api/admin/settings
        설정 관리"]
        AdminDeploy["GET/POST /api/admin/deploy
        배포 관리"]
        NotifyWaitlist["POST /api/admin/notify-waitlist
        알림 발송"]
        CreateAccounts["POST /api/admin/create-accounts
        계정 생성"]
    end

    subgraph webhookAPI [Webhook API]
        ClerkWebhook["POST /api/webhooks/clerk
        Clerk 웹훅"]
    end
```

## 데이터 흐름

```mermaid
sequenceDiagram
    participant User as 사용자
    participant Browser as 브라우저
    participant NextJS as Next.js
    participant Clerk as Clerk Auth
    participant Supabase as Supabase DB
    participant GoogleDrive as Google Drive

    User->>Browser: 페이지 접속
    Browser->>NextJS: 요청
    NextJS->>Clerk: 인증 확인
    
    alt 비로그인 상태
        NextJS->>Browser: 랜딩 페이지 표시
        User->>Browser: 이메일 제출
        Browser->>NextJS: POST /api/submissions
        NextJS->>Supabase: 이메일 저장
        Supabase->>NextJS: 저장 완료
        NextJS->>Browser: 성공 응답
    else 로그인 상태
        Clerk->>NextJS: 인증 토큰
        NextJS->>Supabase: 사용자 데이터 조회
        Supabase->>NextJS: 데이터 반환
        NextJS->>Browser: 홈 페이지 표시
    end

    User->>Browser: Google Drive 연결
    Browser->>NextJS: GET /api/auth/google
    NextJS->>GoogleDrive: OAuth 시작
    GoogleDrive->>Browser: 인증 페이지
    User->>GoogleDrive: 권한 승인
    GoogleDrive->>NextJS: 콜백
    NextJS->>Supabase: 토큰 저장
    NextJS->>Browser: 연결 완료
```

## 인증 및 권한 흐름

```mermaid
flowchart TD
    Request[요청] --> Middleware[middleware.ts]
    
    Middleware --> IsWebhook{웹훅 라우트?}
    IsWebhook -->|Yes| SkipAuth[인증 스킵]
    IsWebhook -->|No| IsProtected{보호된 라우트?}
    
    IsProtected -->|No| AllowAccess[접근 허용]
    IsProtected -->|Yes| CheckAuth{로그인 여부}
    
    CheckAuth -->|No| RedirectSignIn[로그인 페이지로 리다이렉트]
    CheckAuth -->|Yes| IsAdminRoute{관리자 라우트?}
    
    IsAdminRoute -->|No| AllowAccess
    IsAdminRoute -->|Yes| CheckAdminRole{관리자 권한?}
    
    CheckAdminRole -->|No| AccessDenied[접근 거부]
    CheckAdminRole -->|Yes| AllowAccess
```

## 사이트 모드

```mermaid
stateDiagram-v2
    [*] --> WaitlistMode: 초기 상태
    
    WaitlistMode: 대기자 수집 모드
    WaitlistMode: - 이메일 수집 활성화
    WaitlistMode: - /addcow 접근 불가
    
    MVPMode: MVP 모드
    MVPMode: - 제품 소개 활성화
    MVPMode: - /addcow 접근 가능
    
    WaitlistMode --> MVPMode: 관리자가 모드 전환
    MVPMode --> WaitlistMode: 관리자가 모드 전환
```

## 컴포넌트 의존성

```mermaid
flowchart BT
    subgraph reactBits [react-bits]
        Orb
        FadeIn
        SlideUp
        SplitText
        AnimatedGradient
        Particles
    end

    subgraph common [common]
        ErrorBoundary
        LoadingSpinner
    end

    subgraph landing [랜딩 페이지]
        HomeClient --> Orb
        HomeClient --> HeroSection
        HomeClient --> FeaturesSection
        HeroSection --> FadeIn
        HeroSection --> SplitText
        HeroSection --> EmailCollector
        FeaturesSection --> SlideUp
    end

    subgraph user [사용자 UI]
        GlobalDock --> Dock
        ProfileMenu
        DockSettings
    end

    subgraph admin [관리자 UI]
        AdminLayout --> AdminHeader
        StatsCards
        SubmissionsChart
        SubmissionsTable
        UsersTable
        AddUserForm
    end

    subgraph settings [설정 UI]
        ProfileSection
        DockSettingsSection
        GoogleDriveSection
        CommunicationSettingsSection
    end
```

## 기술 스택 아키텍처

```mermaid
flowchart TB
    subgraph frontend [Frontend]
        NextJS[Next.js 16 App Router]
        React[React 19]
        TailwindCSS[Tailwind CSS 4]
        Motion[Motion - Framer Motion]
        Recharts[Recharts]
    end

    subgraph backend [Backend]
        APIRoutes[Next.js API Routes]
        ClerkAuth[Clerk Authentication]
        SupabaseDB[Supabase PostgreSQL]
        SupabaseStorage[Supabase Storage]
        UpstashRedis[Upstash Redis Rate Limiting]
    end

    subgraph external [External Services]
        GoogleDrive[Google Drive API]
        GoogleAnalytics[Google Analytics 4]
        GoogleTagManager[Google Tag Manager]
        Vercel[Vercel Deployment]
        Sentry[Sentry Error Tracking]
    end

    frontend --> backend
    backend --> external
```
