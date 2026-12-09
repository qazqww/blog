---
title: 'JVM 그리고 GC'
date: '2023-05-17'
category: dev
subcategory: java
description: 'Java 프로그램이 JVM 위에서 구체적으로 어떻게 동작하는지 알아본다.'
tags:
  - java
  - jvm
  - gc
---

## *
**Java는 어떻게 작동할까?**\
'JVM이라는 가상 머신 상에서 돌아가기 때문에 플랫폼 독립적이다' 라는 말이나 '힙에는 동적, 스택에는 정적 데이터가 들어간다' 이런 말은 많이 들어봤다.\
하지만 자바 프로그램을 수없이 돌리면서 정작 어떻게 구체적으로 동작하는지는 잘 몰랐기 때문에, 알아보는 시간을 가져보았다.

## JVM
![jvm](https://github.com/qazqww/qazqww.github.io/assets/23431236/867884a7-228b-4cc9-b7bd-47c58f82b239)

.java 소스 코드는 Java Compiler를 통해 컴퓨터가 이해할 수 있는 Byte 코드로 변환된다.\
(javac main.java 명령어로 main.class 파일로 컴파일할 수 있다.)

**Class Loader** : 클래스 파일을 로드하고 메모리에 저장

**Runtime Data Area** : JVM의 메모리 영역

- Method Area : 모든 스레드에서 공유하며, 클래스 정보, 상수, static 변수 등을 저장한다.
- Heap Area : 모든 스레드에서 공유하며, 동적으로 생성된 데이터(new 연산자로 만든 객체의 인스턴스 변수나 배열 등)를 저장한다. Garbage Collector가 주로 관리하는 영역.
- Stack Area : 스레드마다 별도로 존재하며, 메서드 호출 시마다 그 메서드에 대한 스택 프레임을 만들고, 메서드의 지역 변수, 매개 변수, 리턴 값 등을 저장한다.
- PC Register : 현재 스레드가 처리하고 있는 명령어의 주소를 저장
- Native Method Stack : Java 외의 다른 언어(C/C++)로 구성된 메소드를 실행하는 공간 (ex. System.currentTimeMillis())

**Execution Engine** : 바이트 코드를 실행

- Interpreter : 바이트 코드를 한 줄씩 실행한다.
- JIT(Just-In-Time) Compiler : 인터프리터의 속도를 높이기 위해, 런타임 시점에 인터프리터에서 반복 실행되는 코드를 컴파일하여 네이티브 코드로 변환하여 캐시에 저장한다.
- Garbage Collector : 더 이상 사용되지 않는 객체를 찾아 제거한다.

### Java 컴파일 과정

![Complie](https://github.com/qazqww/qazqww.github.io/assets/23431236/6ad7a7e5-6617-42bd-aeaf-b5dad374a4dc)

### 스택 기반으로 동작하는 JVM

JVM이 실행하는 바이트코드는 스택 기반으로 작성된다.

메서드 호출 시에는 메서드를 위한 스택 프레임이 생성되며, 로컬 변수와 매개변수 등이 스택에 저장된다. 메서드 호출이 끝나면 스택 프레임이 제거된다.

스택의 크기를 컴파일 시점에 미리 예측할 수 있어 메모리 할당과 해제를 효율적으로 수행할 수 있으며, 스택 오버플로우 문제도 방지할 수 있다.

이처럼 실행 과정에서 바이트코드의 실행과 관련된 메모리 할당, 해제 방식 때문에 스택 기반의 가상 머신이라 부른다.

## Garbage Collection

가비지 컬렉터의 역할

- 힙 영역의 객체 중에서 가비지를 찾아낸다.
- 가비지를 처리(finalization)하고 힙 메모리를 회수한다.

JDK 1.2부터 java.lang.ref 패키지로 제한적이지만 GC와 상호작용할 수 있다.

### Reachability

GC가 객체를 가비지인지 판별하는 방법\
사용자 코드로 객체의 reachability를 조절하여 GC에 일부 관여할 수 있다.

어떤 객체에 유효한 참조가 있으면 ‘**reachable’**, 그렇지 않으면 ‘**unreachable**’로 구별하며, ‘unreachable’은 가비지로 간주한다.
객체는 다른 객체를 참조할 수 있으므로 객체들은 참조 사슬을 이룰 수 있다. 이 상황에서 유효한 참조 여부를 파악하기 위해 필요한 유효한 최초의 참조를 ‘**객체 참조의 root set**’이라 한다.

힙 영역 외에 다른 메모리 영역(메소드 영역, 스택 영역, 네이티브 영역)에서 힙에 있는 객체를 참조하는 경우가 root set에 해당된다.

### Soft, Weak, Phantom Reference

객체의 reachability를 조절하기 위해서 사용

Soft Reference : 공식에 따라 회수 대상으로 판별 (남은 메모리 양에 비례)\
Weak Reference : GC 작동 시마다 회수 대상으로 판별\
Phantom Reference : 파이널라이즈(회수 처리)에 관여 (잘 쓰이지 않음)\
ReferenceQueue : 회수할 Reference 객체를 enqueue

[Java Reference와 GC](https://d2.naver.com/helloworld/329631)

### Mark and Sweep

Mark : Root가 참조하는 객체, 그 객체가 참조하는 객체를 계속해서 탐색하며 사용 여부를 표시\
Sweep : 힙 내부 전체를 돌면서 Mark되지 않은 메모리를 해제하는 과정\
Stop the World(STW) : Mark 단계에서 전체 스레드가 멈추는 것. 객체 탐색과 STW는 성능 저하에 관여한다.

※ Heap 구조와 Garbage Collection 프로세스 (G1 GC 등장 이전, ~ Java 8)

힙 영역은 Old Generation, Young Generation으로 나뉘며, Young에서는 다시 Eden, Survival 0, Survival 1로 나뉜다.

1. 새 객체는 Eden에 할당된다. Survivor Space들은 비워진 채로 시작
2. Eden이 가득 차면, MinorGC(Young 영역 대상)가 발생한다.
3. 이 때, Reachable 객체는 S0으로 옮겨지고, Unreachable 객체는 Eden이 클리어될 때 함께 메모리에서 사라진다.
4. 다음 MinorGC 발생 시 3번 과정이 이루어지는데, 단 S0 대신 S1을 사용한다. S0에 있던 Reachable객체는 age값이 증가된 채로 S1로 이동한다. (Eden, S0 클리어)
5. 다음엔 다시 S0을 사용하고, 그 다음엔 S1을 사용하고.. 를 반복한다.
즉, Survivor 영역 중 하나는 반드시 비어있다.
age는 Survivor 영역 사이에서 옮겨질 때마다 계속 증가한다.
6. age가 특정값 이상이 되면 Old Generation으로 옮겨지며, 이를 Promotion(진급)이라 한다.
7. Old Generation이 가득 차면 MajorGC(Old 영역 대상)가 발생한다.

(힙 전체인 Young/Old 모두를 Clear하는 작업은 Full GC라 한다.)

[가비지 컬렉터(Garbage Collector) - 가비지 개념과 가비지 컬렉션 프로세스](https://beststar-1.tistory.com/15)
