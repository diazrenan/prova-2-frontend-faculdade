# Modelo de Dados — Faculdade

```mermaid
erDiagram
    USERS {
        int id PK
        string name
        string email
        string password
        string picture
    }

    ADDRESSES {
        int id PK
        int id_user FK
        string name
        string district
        string city
    }

    COURSES {
        int id PK
        string name
        string professor
    }

    USER_COURSES {
        int id PK
        int user_id FK
        int course_id FK
    }

    MESSAGES {
        int id PK
        int course_id FK
        int user_id FK
        string text
    }

    USERS ||--o{ ADDRESSES : "possui"
    USERS ||--o{ USER_COURSES : "matricula-se"
    COURSES ||--o{ USER_COURSES : "recebe"
    COURSES ||--o{ MESSAGES : "contém"
    USERS ||--o{ MESSAGES : "envia"
```
