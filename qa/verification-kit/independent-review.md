# 독립 요구사항 리뷰 패킷

리뷰어는 빌더와 다른 사람이어야 합니다. 빌더 세션에서 이 파일을 작성하지 않습니다.

## 계약

| R1 | play | Implement the full approved DESIGN.md chapter: five cases, sentence assembly, paper-theatre replay, verdicts, results, town map, notebook, save and agent environment. |
| R2 | visual | Write the implementation plan as a markdown document in the project before coding. |
| R3 | visual | Keep the approved product choices: 문장 탐정단, grade 3–4, tablet and desktop, Korean first with an English UI switch. |
| R4 | state | Case 1 must be completable by placing 이/가 and 을/를, rehearsing, and accusing the cat. |
| R5 | state | Swapping the subject and object particles must produce the funny fish-chases-cat replay and contradictions, not the same outcome. |
| R6 | state | A verdict is available only after all sentence slots are filled, the sentence is valid, and the player has rehearsed it at least once. |
| R7 | state | A wrong verdict uses one of three attempts, keeps the clues, and shows a retraction; the sentence can be rebuilt. |
| R8 | visual | The look is a warm paper-cut theatre mystery: layered cream paper, teal shadows, mustard highlights, ink outlines and red evidence accents. |
| R9 | visual | Ship ko-KR and en locale tables, switch with ?lang=, and keep the Korean sentence puzzle with English glosses. |
| R10 | state | Expose the Game-Anything API and a deterministic headless environment with the same actions as browser play. |
| R11 | state | Solving a case unlocks its notebook rule pages with an example sentence and no direct answer key. |
| R12 | visual | Each solved case restores colour to a town district and the map shows the five districts. |
| R13 | play | Progress survives a reload through versioned localStorage without accounts or personal data. |
| R14 | visual | Keyboard-only play, screen-reader labels, 4.5:1 contrast, 48px touch targets and reduced-motion alternatives are present. |

## 실행

```sh
ga session review . --host manual
```

## 판정 형식

각 요구사항에 대해:

- status: built / missing / broken
- evidence: 실제 화면 경로 또는 상태 스크립트 결과
- note: 리뷰어 발언

준비된 세션 티켓: `qa/sessions/review-2026-12-11T05-48-22-653Z-adhheI/session.json`

리뷰어가 verdict를 쓴 뒤:

```sh
ga session review . --finish qa/sessions/review-2026-12-11T05-48-22-653Z-adhheI/session.json
```

결과는 `qa/review.json`에 저장됩니다. 리뷰어 이름과 buildDigest가 없으면 통과로 보지 않습니다.

## 현재 자동 기준선

- 상태 요구사항 6개 built
- 시각·플레이 8개 not assessed
- `ga verify --only spec`는 리뷰어 verdict 전까지 FAIL입니다.
