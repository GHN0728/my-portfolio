'use client'

import { Fragment, useEffect, useState } from 'react'
import { attackPaths, type AttackPathId } from '@/data/attackPaths'
import styles from './AttackPath.module.css'

const STEP_MS = 3200

/* 공격 경로를 한 단계씩 따라가는 다이어그램.
   노드를 누르거나 이전·다음·재생 버튼으로 진행하고, 단계마다 막는 방법을 함께 보여 준다. */
export default function AttackPath({ id }: { id: AttackPathId }) {
  const scenario = attackPaths[id]
  const last = scenario.steps.length - 1
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    if (step >= last) {
      setPlaying(false)
      return
    }
    const timer = setTimeout(() => setStep((s) => s + 1), STEP_MS)
    return () => clearTimeout(timer)
  }, [playing, step, last])

  const go = (next: number) => {
    setPlaying(false)
    setStep(Math.max(0, Math.min(last, next)))
  }

  const togglePlay = () => {
    if (playing) {
      setPlaying(false)
      return
    }
    if (step >= last) setStep(0) // 끝에서 누르면 처음부터 다시
    setPlaying(true)
  }

  const current = scenario.steps[step]

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <p className={styles.title}>{scenario.title}</p>
        <p className={styles.note}>{scenario.note}</p>
      </div>

      <ol className={styles.chain} aria-label="공격 경로 단계">
        {scenario.nodes.map((node, i) => (
          <Fragment key={node.label}>
            {i > 0 && (
              <li className={styles.edge} data-on={i <= step} aria-hidden>
                <span>{scenario.edges[i - 1]}</span>
              </li>
            )}
            <li
              className={styles.node}
              data-state={i < step ? 'done' : i === step ? 'current' : 'todo'}
            >
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === step ? 'step' : undefined}
                aria-label={`${i + 1}단계: ${node.label} (${node.sub})`}
              >
                <small>{i + 1}</small>
                <strong>{node.label}</strong>
                <span>{node.sub}</span>
              </button>
            </li>
          </Fragment>
        ))}
      </ol>

      <div className={styles.progress} aria-hidden>
        <span style={{ width: `${(step / last) * 100}%` }} />
      </div>

      <div className={styles.detail} aria-live="polite">
        <p className={styles.stepNo}>
          {step + 1} / {last + 1} 단계
        </p>
        <p className={styles.stepTitle}>{current.title}</p>
        <div className={styles.panes}>
          <div className={styles.attack}>
            <p className={styles.label}>공격</p>
            <p>{current.attack}</p>
            {'command' in current && current.command && (
              <pre className={styles.command}>
                <code>{current.command}</code>
                {'result' in current && current.result && (
                  <code className={styles.result}>{`→ ${current.result}`}</code>
                )}
              </pre>
            )}
          </div>
          <div className={styles.defense}>
            <p className={styles.label}>막는 방법</p>
            <p>{current.defense}</p>
          </div>
        </div>
      </div>

      <div className={styles.controls}>
        <button type="button" onClick={() => go(0)} disabled={step === 0}>
          처음으로
        </button>
        <button type="button" onClick={() => go(step - 1)} disabled={step === 0}>
          ← 이전
        </button>
        <button type="button" className={styles.play} onClick={togglePlay}>
          {playing ? '일시정지' : step >= last ? '다시 재생' : '자동 재생'}
        </button>
        <button type="button" onClick={() => go(step + 1)} disabled={step === last}>
          다음 →
        </button>
      </div>
    </div>
  )
}
