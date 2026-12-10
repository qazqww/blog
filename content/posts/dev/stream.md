---
title: 'Java의 I/O Stream에 대해'
date: '2022-12-08'
category: dev
subcategory: java
description: 'Java I/O 스트림의 종류와 File, RandomAccessFile 클래스를 정리했다.'
tags:
  - java
  - io
---

#### \*

Stream 중 몇몇 클래스는 알고리즘을 풀면서 필수로 쓰기 때문에 익숙하기도 하지만, 막상 그 메커니즘에 대해선 (배워본 적은 있으나) 잘 알지는 못하였다. 최근에 다시금 Stream에 대한 궁금증이 들어 한 번 정리해보았다.

### 스트림이란?

자바는 파일이나 콘솔의 입출력을 **스트림**이라는 흐름을 통해 다룬다.

스트림은 *데이터 흐름의 추상화*이며, *프로그램과 입출력 매체 사이의 중간다리 역할*을 한다.

스트림은 한 방향으로만 통신하므로 입력과 출력을 동시에 처리할 순 없으며,\
자바에서는 java.io 패키지를 통해 InputStream과 OutputStream 클래스를 제공한다.

또한, 자바에서는 콘솔과 같은 표준 입출력 장치를 위해 java.lang 패키지의 System이라는 표준 입출력 클래스를 제공한다.\
(표준 입출력 스트림은 자바가 자동 생성해주므로, 별도로 생성하지 않아도 된다.)

| System 클래스 변수 | 입출력 스트림 | 설명                         |
| ------------------ | ------------- | ---------------------------- |
| System.in          | InputStream   | 콘솔로부터 데이터를 입력받음 |
| System.out         | PrintStream   | 콘솔로 데이터를 출력         |
| System.err         | PrintStream   | 콘솔로 표준 에러를 출력      |

표준 입출력 장치가 아닌 다른 장치로의 변경도 가능하다.

- static void setIn(InputStream in)
- static void setOut(PrintStream out)
- static void setErr(PrintStream err)

#### 스트림의 종류

- **바이트 기반 스트림**\
  자바의 스트림은 기본적으로 바이트 단위로 데이터를 전송한다.
- **문자 기반 스트림**\
  문자를 나타내기 위해서는 바이트의 인코딩 변환이 필요하며, Reader/Writer가 그 역할을 맡는다.\
  클래스명이 InputStream는 Reader로, OutputStream는 Writer로 변경된다.

| 바이트 기반          |                       | 문자 기반       |                 | 입출력 대상 |
| -------------------- | --------------------- | --------------- | --------------- | :---------: |
| 입력                 | 출력                  | 입력            | 출력            |             |
| FileInputStream      | FileOutputStream      | FileReader      | FileWriter      |    파일     |
| ByteArrayInputStream | ByteArrayOutputStream | CharArrayReader | CharArrayWriter |   메모리    |
| PipedInputStream     | PipedOutputStream     | PipedReader     | PipedWriter     | 스레드 통신 |
| AudioInputStream     |                       |                 |                 | 오디오 장치 |
|                      |                       | StringReader    | StringWriter    |   문자열    |

- **보조 스트림**\
  실제로 데이터를 주고받지는 않지만, 다른 스트림의 기능을 보충하거나 새로운 기능을 추가해주는 스트림이다.

| 입력                                 | 출력                                  | 설명                                                                       |
| ------------------------------------ | ------------------------------------- | -------------------------------------------------------------------------- |
| FilterInputStream (FilterReader)     | FilterOutputStream (FilterWriter)     | 필터를 통한 입출력                                                         |
| BufferedInputStream (BufferedReader) | BufferedOutputStream (BufferedWriter) | 버퍼를 통한 입출력                                                         |
| DataInputStream                      | DataOutputStream                      | 입출력 스트림으로부터 자바의 기본 타입으로 데이터를 읽어올 수 있게 함      |
| ObjectInputStream                    | ObjectOutputStream                    | 데이터를 객체 단위로 읽거나, 역직렬화(\*)/직렬화                           |
| SequenceInputStream                  |                                       | 두 개의 입력 스트림을 논리적으로 연결                                      |
| PushbackInputStream (PushbackReader) |                                       | 다른 입력 스트림에 버퍼를 이용하여 push back이나 unread와 같은 기능을 추가 |
|                                      | PrintStream (PrintWriter)             | print/printf로 여러 타입을 문자열로 포맷하는 기능 추가                     |

(\* 역직렬화 : 디스크에 저장한 데이터를 읽거나, 네트워크 통신으로 받은 데이터를 메모리에 쓸 수 있도록 변환하는 것)

### File 관련

위의 다양한 입출력 스트림으로 파일을 통한 입출력 작업도 수행할 수 있다.
하지만 파일의 제거나 디렉토리 관련 작업은 수행할 수 없어서, 자바에서는 File 클래스를 제공한다.

주요 메소드

- File(String pathname) : 파일 객체 생성
- File(String parent, String child)
- File(File parent, String child)
- File(URI uri)
- createNewFile() : 물리적인 파일을 생성
- mkdir(), mkdirs()
- delete()

참고 : [Java docs - File](https://docs.oracle.com/javase/7/docs/api/java/io/File.html)

#### RandomAccessFile 클래스

위의 다양한 입출력 스트림을 이용하면 파일에 순차적으로 입출력 작업을 수행할 수 있다.
만약 임의의 지점에 접근하여 작업을 수행하고자 한다면 RandomAccessFile 클래스를 사용하면 된다.
이 클래스는 파일만 대상으로 할 수 있으며, 임의의 지점에서 입출력을 동시에 수행할 수 있다.

RandomAccessFile의 생성자는 파일 이름과 파일 모드를 인수로 사용한다.

- "r" : 읽기 전용
- "rw" : 읽기와 쓰기 모두 가능, 만약 파일이 없으면 새로운 파일 생성

예제

```java
public static void main(String[] args){
        // "rw" 모드로 "data.txt" 파일을 개방함.
    try (RandomAccessFile file = new RandomAccessFile("data.txt", "rw")) {
        System.out.println(file.getFilePointer()); // 0 : 파일 포인터의 현재 위치를 반환함.
        file.writeInt(10);                         // 정수 10을 저장함.
        System.out.println(file.getFilePointer()); // 4
        file.seek(20);                             // 파일 포인터의 위치를 20으로 이동시킴.
        System.out.println(file.getFilePointer()); // 20
    } catch (IOException e) {
        e.printStackTrace();
    }
}
```

#### 참고 사이트

[TCP School](http://www.tcpschool.com/java/java_io_stream)\
[[Java] 스트림정의와 Scanner와 BufferedReader차이, BufferedReader사용한 백준 15552번 문제 풀이](https://deftkang.tistory.com/209)\
[BufferedReader와 Scanner](https://carpediem0212.tistory.com/11)
