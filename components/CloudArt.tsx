import styles from './CloudArt.module.css'

/* 첫 화면 '지금 공부하는 분야' 패널의 대표 그림: 클라우드를 지키는 방패와 S3·IAM·CloudTrail */
export default function CloudArt() {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 360 230"
      role="img"
      aria-label="방패로 보호되는 클라우드와 연결된 S3 저장소, IAM 권한, CloudTrail 기록"
    >
      {/* 서비스와 클라우드를 잇는 선 */}
      <g className={styles.links}>
        <path d="M70 178 C 90 150, 120 140, 140 128" />
        <path d="M180 196 L 180 150" />
        <path d="M290 178 C 270 150, 240 140, 220 128" />
      </g>

      {/* 클라우드 */}
      <path
        className={styles.cloud}
        d="M112 130 a34 34 0 0 1 8-66 a46 46 0 0 1 86-14 a38 38 0 0 1 54 34 a30 30 0 0 1-6 46 z"
      />

      {/* 방패와 자물쇠 */}
      <g className={styles.shield}>
        <path d="M180 46 l30 11 v22 c0 20-13 33-30 40 c-17-7-30-20-30-40 v-22 z" />
        <rect x="168" y="78" width="24" height="18" rx="3" />
        <path d="M173 78 v-6 a7 7 0 0 1 14 0 v6" fill="none" />
      </g>

      {/* S3 저장소 */}
      <g className={styles.node}>
        <ellipse cx="52" cy="186" rx="18" ry="6" />
        <path d="M34 186 v20 a18 6 0 0 0 36 0 v-20" />
        <text x="52" y="226">S3</text>
      </g>

      {/* IAM 열쇠 */}
      <g className={styles.node}>
        <circle cx="172" cy="206" r="8" />
        <path d="M180 206 h18 m-6 0 v6 m-6-6 v5" />
        <text x="180" y="226">IAM</text>
      </g>

      {/* CloudTrail 기록 */}
      <g className={styles.node}>
        <rect x="292" y="176" width="32" height="36" rx="3" />
        <path d="M299 186 h18 M299 194 h18 M299 202 h11" />
        <text x="308" y="226">CloudTrail</text>
      </g>
    </svg>
  )
}
