// 세미나 발표 내용을 단계별로 따라가는 공격 경로 애니메이션 데이터
// 공개 사이트이므로 실제 계정 ID, ARN, IP, 키는 넣지 말고 <ARN> 같은 자리 표시로 쓰세요

export type AttackStep = {
  title: string
  attack: string // 이 단계에서 공격자가 한 일
  command?: string // 실습에서 쓴 명령어
  result?: string // 명령어 결과
  defense: string // 이 단계를 막거나 잡아내는 방법
}

export type AttackScenario = {
  title: string
  note: string
  nodes: { label: string; sub: string }[]
  edges: string[] // 노드 사이 화살표 이름 (nodes보다 1개 적음)
  steps: AttackStep[] // 노드마다 한 단계 (nodes와 개수가 같음)
}

export const attackPaths = {
  s3: {
    title: '비공개 버킷이 Role 권한으로 열리는 과정',
    note: '발표에서 분석한 Capital One(2019) 사례의 구조를 단계별로 다시 그렸습니다.',
    nodes: [
      { label: '공격자', sub: '외부 인터넷' },
      { label: 'EC2 + WAF', sub: '설정 오류' },
      { label: '메타데이터', sub: '169.254.169.254' },
      { label: 'IAM Role', sub: '임시 자격증명' },
      { label: 'S3 버킷', sub: '비공개 설정' },
    ],
    edges: ['요청', 'SSRF', 'IMDSv1', 'S3 권한'],
    steps: [
      {
        title: '외부에서 서버로 요청',
        attack: '공격자가 EC2에서 동작하는 WAF로 요청을 보낸다. 겉보기에는 평범한 외부 요청이다.',
        defense: 'WAF와 애플리케이션이 받은 요청을 그대로 믿지 않도록 설정을 점검한다.',
      },
      {
        title: 'SSRF로 내부 주소 요청',
        attack: 'WAF 설정 오류로 서버가 공격자 대신 내부 자원에 요청을 보내게 만든다 (SSRF).',
        defense: '서버가 대신 요청할 수 있는 주소를 제한하고, 내부 주소로 가는 요청을 차단한다.',
      },
      {
        title: '메타데이터에서 자격증명 획득',
        attack: 'IMDSv1은 토큰 없이 응답하므로, 메타데이터 주소에서 EC2에 연결된 Role의 임시 자격증명을 받아낸다.',
        command: 'GET http://169.254.169.254/latest/meta-data/iam/security-credentials/<ROLE>',
        defense: 'IMDSv2를 강제해 토큰 없는 메타데이터 요청을 거부한다.',
      },
      {
        title: '훔친 Role 권한 행사',
        attack: '탈취한 키로 Role 권한을 그대로 쓴다. WAF에 붙은 Role이 업무에 필요 없는 넓은 S3 권한을 가지고 있었다.',
        command: '$ aws s3 ls',
        result: '계정의 버킷 목록 전체 출력',
        defense: 'Role 권한을 필요한 버킷과 동작으로 최소화한다. 실습에서도 S3FullAccess Role 하나로 모든 버킷이 조회됐다.',
      },
      {
        title: '비공개 버킷에서 대량 유출',
        attack: '버킷은 비공개였지만 Role 권한으로 고객 데이터를 내려받았다. 약 1억 600만 명의 정보가 유출됐다.',
        defense: 'CloudTrail 데이터 이벤트와 Macie로 비정상적인 대량 접근을 탐지한다.',
      },
    ],
  },
  iam: {
    title: '조회 전용 계정이 관리자가 되는 과정',
    note: 'CloudGoat iam_privesc_by_rollback 시나리오에서 실제로 실행한 순서입니다.',
    nodes: [
      { label: 'raynor', sub: '조회 전용 계정' },
      { label: '연결된 정책', sub: 'cg-raynor-policy' },
      { label: '정책 버전', sub: 'v1 ~ v5' },
      { label: '과거 버전 v3', sub: 'Action * / Resource *' },
      { label: '관리자 권한', sub: 'S3 전체 접근' },
    ],
    edges: ['정찰', '버전 조회', '열람', '롤백'],
    steps: [
      {
        title: '공격 전 권한 확인',
        attack: '공격자 계정 raynor로 S3를 조회하면 거부된다. 가진 권한은 조회와 기본 버전 변경뿐이다.',
        command: '$ aws s3 ls --profile raynor',
        result: 'AccessDenied',
        defense: '조회(List·Get) 이벤트도 CloudTrail에 기록돼 사후 분석에 쓰인다.',
      },
      {
        title: '내게 붙은 정책 찾기',
        attack: 'raynor에 연결된 정책의 이름과 ARN을 확인하고, 이 정책을 파고들기로 한다.',
        command: '$ aws iam list-attached-user-policies --user-name raynor',
        result: 'cg-raynor-policy 발견',
        defense: '정찰 이벤트가 CloudTrail에 남는다. 실제 로그에서도 공격 순서가 그대로 확인됐다.',
      },
      {
        title: '정책 버전 목록 보기',
        attack: '버전이 다섯 개 있고, 지금 적용 중인 기본 버전은 v1뿐이다. 나머지는 쓰이지 않고 남아 있다.',
        command: '$ aws iam list-policy-versions --policy-arn <ARN>',
        result: 'IsDefaultVersion: true → v1',
        defense: '쓰지 않는 과거 버전은 바로 지운다. 되돌릴 버전이 없으면 이 공격은 여기서 끝난다.',
      },
      {
        title: '과거 버전에서 관리자 권한 발견',
        attack: '과거 버전을 하나씩 열어 보다가 v3에서 Action과 Resource가 모두 *인 관리자 권한을 찾는다.',
        command: '$ aws iam get-policy-version --policy-arn <ARN> --version-id v3',
        result: '"Action": "*", "Resource": "*"',
        defense: '권한을 줄일 때는 새 버전을 만드는 데서 끝내지 말고 위험한 옛 버전을 함께 삭제한다.',
      },
      {
        title: '롤백 한 줄로 관리자 획득',
        attack: '기본 버전을 v3으로 바꾸자 S3 조회가 성공한다. 조회 전용 계정이 명령 한 줄로 관리자가 됐다.',
        command: '$ aws iam set-default-policy-version --policy-arn <ARN> --version-id v3',
        result: '이후 aws s3 ls 성공',
        defense: '최소 권한으로 SetDefaultPolicyVersion을 주지 않고, 권한 경계로 상한선을 둔다. 이 변경 이벤트에 CloudWatch 알람을 걸면 롤백 순간 바로 알 수 있다.',
      },
    ],
  },
} satisfies Record<string, AttackScenario>

export type AttackPathId = keyof typeof attackPaths
