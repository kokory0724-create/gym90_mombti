# 몸BTI 트레이너 앱

헬스장 CRM 시스템 - 회원, 코치, 관리자 포털

## 기술 스택

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Lucide React (아이콘)

## 로컬 개발

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

개발 서버는 http://localhost:4000 에서 실행됩니다.

## Vercel 배포

### 1. GitHub에 프로젝트 푸시

```bash
# Git 초기화 (아직 안 했다면)
git init

# GitHub 저장소 생성 후
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/your-username/your-repo-name.git
git push -u origin main
```

### 2. Vercel 배포

1. [Vercel](https://vercel.com)에 가입/로그인
2. "Add New Project" 클릭
3. GitHub 저장소 선택
4. 프로젝트 설정:
   - Framework Preset: Next.js
   - Root Directory: ./
   - Build Command: `npm run build`
   - Output Directory: .next
5. "Deploy" 클릭

### 3. 환경 변수 (필요한 경우)

Vercel 대시보드 > 프로젝트 설정 > Environment Variables에서 설정

## 주요 기능

- 회원 관리 (PT/SPT 회원, 상담회원)
- 몸BTI 분석 시스템
- 인바디 기록 관리
- 모라핏 기록 관리
- 운동일지 관리
- 상담 통계

