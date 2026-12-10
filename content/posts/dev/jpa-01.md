---
title: 'JPA - 01. 기본 매핑'
date: '2023-06-28'
category: dev
subcategory: java
description: 'JPA의 기본 설정, 엔티티 매핑, 식별자 생성 방식과 @Embeddable을 정리했다.'
tags:
  - java
  - jpa
  - database
---

### JPA

ORM 스펙 (Object-Relational Mapping)\
자바 객체와 관계형 DB 간의 매핑 처리를 위한 API

※ 버전 관련\
JPA 2.2 버전부터 JCP에서 이클립스 재단으로 이관\
Jakarta EE 9 버전에 포함된 JPA 3.0 (스프링 6버전부터 지원)

### 특징

- Annotation을 이용한 매핑 설정
  - XML로도 가능
- String, int, LocalDate 등 기본적인 타입에 대한 매핑 지원
- 커스텀 타입 변환기 지원
  - 내가 만든 클래스 타입을 DB 칼럼에 매핑 가능
- 밸류 타입 매핑 지원
  - 하나 이상의 칼럼을 하나의 타입으로 매핑 가능
- 클래스 간 연관관계 지원
  - 1:1, 1:N, N:1, N:M
- 상속에 대한 매핑 지원

### Hibernate

JPA 스펙을 구현한 ORM 라이브러리\
※ hibernate-hikaricp : 커넥션 풀을 설정하기 위한 모듈

### persistence.xml

JPA가 관리할 영속성에 대한 정보를 담고 있다.

```xml
<persistence xmlns="http://xmlns.jcp.org/xml/ns/persistence" version="3.0">
    <persistence-unit name="jpabegin" transaction-type="RESOURCE_LOCAL">
        <class>jpabasic.reserve.domain.User</class>
        <exclude-unlisted-classes>true</exclude-unlisted-classes>
        <properties>
            <property name="jakarta.persistence.jdbc.driver" value="com.mysql.cj.jdbc.Driver"/>
            <property name="jakarta.persistence.jdbc.url" value="jdbc:mysql://localhost/jpabegin?characterEncoding=utf8"/>
            <property name="jakarta.persistence.jdbc.user" value="jpauser"/>
            <property name="jakarta.persistence.jdbc.password" value="jpapass"/>

            <property name="hibernate.dialect" value="org.hibernate.dialect.MySQLDialect"/>
            <property name="hibernate.hikari.poolName" value="pool"/>
            <property name="hibernate.hikari.maximumPoolSize" value="10"/>
            <property name="hibernate.hikari.minimumIdle" value="10"/>
            <property name="hibernate.hikari.connectionTimeout" value="1000"/> <!--1s-->
        </properties>
    </persistence-unit>
</persistence>
```

persistence-unit name : 영속성 관리하는 단위를 대표하는 이름 (식별자)\
class : 어떤 클래스를 매핑 클래스로 사용할 것인가\
(exclude-unlisted-classes를 false로 설정 시, 추가되지 않은 클래스도 JPA가 자동으로 검색해준다)\
DB 연결할 때 사용할 드라이버, DB URL, 유저 정보\
hibernate(구현체), 커넥션 풀에 대한 설정

※ Dialect란?\
ORM은 객체 매핑을 통해 자동으로 쿼리를 작성해주는데, DBMS의 종류에 따라 쿼리가 조금씩 달라진다.
때문에 어떤 DBMS를 사용하는지 알려줄 수 있도록 데이터베이스 유형을 지정하는 것이 Dialect 설정이다.

### Annotation

`@Entity` : DB 테이블과 매핑 대상인 클래스임을 표시\
JPA는 기본적으로 Entitiy 단위로 DB 테이블과 클래스를 매핑

`@Table(name = "jpauser")` : 매핑할 테이블 지정 (jpauser 테이블과 매핑)\
`@Id` : 식별자에 대응

일반적으로는 변수명과 동일한 칼럼에 매핑\
`@Column(name = “create_date”)` : 매핑할 칼럼명 지정 (변수명과 칼럼이 불일치하는 경우)

`@Enumerated` : enum 타입 매핑할 때

`@Temporal` : 자바의 Date, Calendar 타입 매핑 (JAVA8의 LocalDateTime 등장 이후로 거의 안 씀)\
`@Basic` : 기본 지원 타입 매핑 (거의 안 씀)

**@Table**\
생략 시 클래스 이름과 동일한 이름에 매핑

- 속성
  - name : 테이블 이름
  - catalog : 카탈로그 이름 (ex. MySQL DB 이름)
  - schema : 스키마 이름 (ex. Oracle 스키마 이름)

**@Enumerated**

- 설정 값
  - EnumType.STRING : enum 타입 값 이름을 저장\
    ⇒ 문자열 타입 칼럼에 매핑
  - EnumType.ORDINAL : enum 타입의 값 순서를 저장 (기본값)\
    ⇒ 숫자 타입 칼럼에 매핑\
    중간에 값이 들어가면 순서 변동이 생기기 때문에 비추천

```java
// 예시
public enum Grade {
	S1, S2, S3, S4
}

EnumType.STRING -> "S1"
EnumType.ORDINAL -> 0
```

### Entity Class의 제약 스펙

@Entity 필수\
@Id 필수\
기본 생성자(인자 X) 필요\
기본 생성자의 공개 범위는 public or protected (hibernate는 private 처리가 가능하긴 함)\
최상위 클래스여야 함\
final 사용 불가

### 접근 타입

1. 필드 접근 : 필드 값을 사용하여 매핑
2. 프로퍼티 접근 : getter/setter 메서드를 사용하여 매핑

@Id 어노테이션을 필드에 붙이면 필드 접근\
@Id 어노테이션을 getter 메서드에 붙이면 프로퍼티 접근\
@Access 어노테이션을 사용하여 명시적으로 지정 가능

- @Access(AccessType.PROPERTY) / @Access(AccessType.FIELD)
- 클래스/개별 필드에 적용 가능

필드 접근의 장점 : 데이터베이스와의 매핑을 명확하게 보여주고, 프로퍼티 메서드를 만들 필요가 없다.\
프로퍼티 접근의 장점 : 논리적인 캡슐화가 가능하다.

---

### 실제 연동 코드

```java
public void save() {
    EntityManager entityManager = EMF.createEntityManager();
    EntityTransaction transaction = entityManager.getTransaction();
    try {
        transaction.begin();
        User user = new User("user@user.com", "user", LocalDateTime.now());
        entityManager.persist(user);
        transaction.commit();
    } catch (RuntimeException ex) {
		if (transaction.isActive()) {
            transaction.rollback();
		}
		throw ex;
    } finally {
        entityManager.close();
    }
}
```

EntityManagerFactory는 영속 단위 기준으로 생성\
커넥션 풀 등 DB 연동에 필요한 자원 생성\
어플리케이션 구동 시 한 번만 생성

실제 DB 연동은 EntityManager를 통해 이루어진다\
persist 등 쿼리는 flush 시점에서 실행된다. (영속 컨텍스트 때문)

**EntityManager의 CRUD 메소드**

- persist( {class} ) : DB에 저장
- find( {class type}, {key} ) : 식별자로 해당 클래스 데이터 찾기
  해당 데이터 없으면 null 리턴, 타입이 맞지 않으면 exception 발생
- remove( {class} ) : DB에서 삭제
  find로 읽어온 객체를 전달해야 가능 (트랜잭션 범위 밖에서 불러온 객체는 삭제할 수 없음)
  작업 도중 다른 프로세스가 데이터를 삭제 시 exception 발생

※ 수정 : 영속 컨텍스트는 트랜잭션 범위 내에서 변경된 값을 자동으로 반영

### 영속 컨텍스트

엔티티/객체를 저장하고 있는 메모리 공간\
EntityManager 단위로 영속 컨텍스트를 관리\
커밋 전까지의 변경을 추적, 트랜잭션 커밋 시점에 영속 컨텍스트의 변경 내역을 DB에 반영

### 간단한 코드 실행으로 알아본 JPA의 장점 정리

간단한 설정으로 클래스와 테이블 간 매핑 처리가 가능\
EntityManager를 이용하여 DB 연동을 처리할 수 있음\
객체 변경만으로 DB 테이블 업데이트도 가능\
단순 CRUD는 쿼리 작성이 필요없음

---

### 식별자 생성 방식

- 직접 할당
- 식별 칼럼 방식
- 시퀀스 사용 방식
- 테이블 사용 방식

**직접 생성 방식**\
@Id 설정 대상에 직접 값 설정\
사용자가 입력한 값, 규칙에 따라 생성한 값(ex. 이메일, 주문 번호) 등을 직접 넣어줌

**식별 칼럼 방식**\
DB의 식별 칼럼에 매핑\
DB가 식별자를 생성하므로 객체 생성 시에 식별값을 설정하지 않음\
`@GeneratedValue(strategy = GenerationType.IDENTITY)` 로 사용 가능\
INSERT 쿼리를 실행해야 식별자를 알 수 있음 (persist() 호출 시점에 INSERT 쿼리 실행)

**시퀀스 사용 방식**\
JPA가 DB 시퀀스를 사용하여 식별자 생성 처리 (Oracle 등에서 지원)\
객체 생성 시에 식별값을 설정하지 않음\
`@SequenceGenerator`로 시퀀스 생성기 설정\
`@GeneratedValue`의 generator로 시퀀스 생성기 지정\
persist() 호출 시점에 시퀀스를 사용하여 식별자 값이 할당됨 (persist() 호출해도 INSERT 쿼리는 실행하지 않음)

```java
// 예시
@SequenceGenerator(
	name = "log_seq_gen",
	sequenceName = "activity_seq",
	schema = "crm",
	allocationSize = 1
	// 미리 확보할 시퀀스 번호의 개수. (기본값 50)
	// 1로 잡으면 순차적으로 빈틈없이 증가하지만, 시퀀스 조회가 항상 발생한다.
)
@GeneratedValue(generator = "log_seq_gen", strategy = GenerationType.SEQUENCE)
private Long id;
```

**테이블 사용 방식**\
테이블에 엔티티를 위한 키를 보관\
해당 테이블을 이용해서 다음 식별자 생성\
`@TableGenerator`로 테이블 생성기 설정\
`@GeneratedValue`의 generator로 테이블 생성기 지정\
persist() 호출 시점에 테이블을 사용하여 식별자 값이 할당됨 (persist() 호출해도 INSERT 쿼리는 실행하지 않음)

식별자 생성 테이블의 구조

- 엔티티 이름 칼럼
- 식별자 보관 칼럼

```sql
create table id_seq (
	entity varchar(100) not null primary key,
	nextval bigint
) engine innodb character set utf8mb4;
```

```java
@TableGenerator(
	name = "accessIdGen",
	table = "id_seq",
	pkColumnName = "entity",
	pkColumnValue = "accesslog",
	valueColumnName = "nextval",
	initialValue = 0,
	allocationSize = 1
)
@GeneratedValue(generator = "accessIdGen", strategy = GenerationType.TABLE)
private Long id;
```

### @Embeddable

엔티티가 아닌 타입을 한 개 이상의 필드와 매핑할 때 사용\
개별 속성을 모아 타입으로 만들어 모델을 더 잘 표현할 수 있음\
※ 같은 @Embeddable 필드를 여러 개 사용하려면 `@AttributeOverride`로 재정의 필요

```java
// 예시
@Embeddable
public class Address {
	@Column(name = "addr1")
	private String address1;
	@Column(name = "addr2")
	private String address2;
	@Column(name = "zipcode")
	private String zipcode;
}

// 위 타입을 엔티티에서 사용
@Entity
@Table(name = "hotel_info")
public class Hotel {
	@Id
	private String id;
	@Embedded
	private Address address;

	@AttributeOverrides({
		@AttributeOverride(name = "address1", column = @Column(name = "waddr1")),
		@AttributeOverride(name = "address2", column = @Column(name = "waddr2")),
		@AttributeOverride(name = "zipcode", column = @Column(name = "wzipcode"))
	})
	@Embedded
	private Address workAddress;
}
```

**서로 다른 테이블의 값을 @Embeddable로 표현할 때**

**1. @SecondaryTable 사용**

```java
@Embeddable
public class Intro {
	@Column(table = "writer_intro", name = "content_type")
	private String contentType;
	@Column(table = "writer_intro")
	private String content;
}

@Entity
@SecondaryTable(name = "writer_intro",
		pkJoinColumns = @PrimaryKeyJoinColumn(name = "writer_id",
			referencedColumnName = "id"
		)
)
public class Writer {
	@Id
	private int id;
	@Embedded
	private Intro intro;
	...
}
```

**2. @SecondaryTable + @AttributeOverride 사용**\
여러 곳에서 쓰일법한 클래스에 사용하기 좋은 방법

```java
@Entity
@SecondaryTables({
	@SecondaryTable(name = "writer_address",
		pkJoinColumns = @PrimaryKeyJoinColumn(name = "writer_id",
			referencedColumnName = "id")),
	...
})
public class Writer {
	@Id
	private String id;

	@Embedded
	@AttributeOverrides({
		@AttributeOverride(name = "address1",
			column = @Column(table = "writer_address", name = "addr1")),
		@AttributeOverride(name = "address2"
			column = @Column(table = "writer_address", name = "addr2")),
		@AttributeOverride(name = "zipcode",
			column = @Column(table = "writer_address"))
	})
	private Address address;
}
```
