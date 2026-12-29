1. The OTP value is stored directly in Redis, and it is deleting the OTP after returning the status SUCCESS.                  But POST /api/auth/register returns 202 Accepted, the OTP should still be in Redis for up to 10 minutes.

   If Redis is running locally with the default port, open a terminal and run:
   redis-cli

   GET registration:otp:user@example.com
   GET pwd-reset:otp:user@example.com
   TTL registration:otp:user@example.com

2. CartServiceImpl stores each customer’s cart in Redis as a hash named cart:<customerId>. 
   Each menu item ID is a field, and its cart item data is stored as JSON.

   If Redis is running locally with the default port, open a terminal and run:
   redis-cli

   Then, using the customer ID:
   HGETALL cart:<customerId>
   HLEN cart:<customerId>

3. Important setup to increase Postgres max. Connections    

   SHOW max_connections;           

   SELECT count(*) AS active_connections FROM pg_stat_activity;

   SELECT datname, application_name, state, count(*)
   FROM pg_stat_activity
   GROUP BY datname, application_name, state
   ORDER BY count(*) DESC;

   SELECT pg_terminate_backend(pid)
   FROM pg_stat_activity 
   WHERE application_name LIKE 'pgAdmin%' 
   AND state = 'idle';

   -- spring props in all microservices
   -- spring.datasource.hikari.maximum-pool-size=3
   -- spring.datasource.hikari.minimum-idle=1
            {OR}
   ALTER SYSTEM SET max_connections = 200;

4. MongoDB: feature-ai-service stores feature records in feature_records. notification-service stores notifications and user preferences, payment-related.
   
   MongoDB compass(or any terminal but not GUI)

[//]: # (   mongosh "mongodb://localhost:27017/notification_db") 
   mongosh
   show collections           --> to find the collections
   use collection_name        --> switch into particular collection
   show dbs                   --> to find the dbs
   use db_name                --> switch into particular db
   db.collection_name.find()  --> to get Documents
   db.collection_name.help() etc