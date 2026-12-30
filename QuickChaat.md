# 🛠️ Local Debugging Guide

## 🍽️ Order flow

```mermaid
flowchart TD
    A["🏪 RESTAURANT OWNER<br/>OPENs the restaurant"] --> B["🧑 CUSTOMER<br/>places an order"]
    B --> C["🏪 RESTAURANT OWNER<br/>updates OrderStatus"]
    C --> D["🛵 DELIVERY PARTNER comes ONLINE and<br/>picks up the READY_FOR_PICKUP order"]
    D --> E["🛵 DELIVERY PARTNER<br/>updates DeliveryStatus"]
    E --> F["🧑 CUSTOMER<br/>receives the DELIVERED order"]
    F --> G["🧑 CUSTOMER<br/>provides reviews"]
    G --> H["🏪 RESTAURANT OWNER and 🛵 DELIVERY PARTNER<br/>view CUSTOMER reviews"]
```

---

> Quick commands for inspecting **Redis**, **MongoDB** and **PostgreSQL** on your local machine.

| Section | What's inside | Tool |
|---------|---------------|------|
| [🔴 **Redis usage**](#-redis-usage) | OTP storage, cart storage | `redis-cli` |
| [🍃 **MongoDB usage**](#-mongodb-usage) | Feature and notification data | `mongosh` |
| [🐘 PostgreSQL](#-postgresql-max-connections) | Max connections | SQL |

---

## 🔴 Redis usage

> [!IMPORTANT]
> **Redis holds two things:** OTPs (temporary, up to 10 minutes) and customer carts (one hash per customer).

| Use | Key pattern | Type |
|-----|-------------|------|
| Registration OTP | `registration:otp:<email>` | Value |
| Password reset OTP | `pwd-reset:otp:<email>` | Value |
| Cart | `cart:<customerId>` | Hash |

### 🔐 OTP storage

The OTP value is stored **directly in Redis**. It is deleted once verification returns `SUCCESS`.

> [!NOTE]
> `POST /api/auth/register` returns **`202 Accepted`**. At this point the OTP should still be in Redis, for up to **10 minutes**.

With Redis running locally on the default port, open a terminal:

```bash
redis-cli
```

```redis
GET registration:otp:user@example.com
GET pwd-reset:otp:user@example.com
TTL registration:otp:user@example.com
```

| `TTL` result | Meaning |
|:------------:|---------|
| Positive number | Seconds left before expiry |
| `-1` | Key exists but has no expiry |
| `-2` | Key does not exist (expired, deleted or never created) |

---

### 🛒 Cart storage

`CartServiceImpl` stores each customer's cart as a Redis **hash**.

| Part | Value |
|------|-------|
| Key | `cart:<customerId>` |
| Field | Menu item ID |
| Value | Cart item data (JSON) |

```bash
redis-cli
```

Replace `<customerId>` with the real customer ID:

```redis
HGETALL cart:<customerId>    # all items in the cart
HLEN cart:<customerId>       # number of distinct menu items
```

---

## 🍃 MongoDB usage

> [!IMPORTANT]
> **MongoDB is used by two services:** `feature-ai-service` and `notification-service`.

| Service | What it stores |
|---------|----------------|
| `feature-ai-service` | Feature records, in `feature_records` |
| `notification-service` | Notifications, user preferences and payment-related data |

MongoDB connection URL

mongodb://localhost:27017/notification_db

mongodb://localhost:27017/quickchaat_features

Use the **MongoDB Shell** in a terminal (not the Compass GUI):

```bash
mongosh
```

```javascript
show dbs                        // list databases
use db_name                     // switch to a database
show collections                // list its collections
db.collection_name.find()       // get documents
db.collection_name.help()       // list available collection methods
```

> [!TIP]
> `use` switches **databases** only. You don't switch into a collection; query it with `db.collection_name`.

---

## 🐘 PostgreSQL max connections

### Check the current usage

```sql
SHOW max_connections;

SELECT count(*) AS active_connections
FROM pg_stat_activity;
```

> [!NOTE]
> This count includes idle connections and PostgreSQL's own background processes.

### See who is holding connections

```sql
SELECT datname, application_name, state, count(*)
FROM pg_stat_activity
GROUP BY datname, application_name, state
ORDER BY count(*) DESC;
```

### Close idle pgAdmin sessions

> [!WARNING]
> This forcibly disconnects the matching sessions.

```sql
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE application_name LIKE 'pgAdmin%'
  AND state = 'idle';
```

### Fix: choose an option

**Option A: shrink the connection pool** (set in every microservice)

```properties
spring.datasource.hikari.maximum-pool-size=3
spring.datasource.hikari.minimum-idle=1
```

**Option B: raise the server limit**

```sql
ALTER SYSTEM SET max_connections = 200;
```

> [!IMPORTANT]
> Option B takes effect only after a **PostgreSQL restart**.
