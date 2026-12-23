steps to run app:
1. check whether redis, RabbitMQ are running or not through Docker. Ifn't run it.
   
   docker run -d --name <redis_container_name> -p 6379:6379 redis:7-alpine
   
   docker run -d --name <rabbitmq_container_name> -p 5672:5672 -p 15672:15672 rabbitmq:3-management

   RabbitMQ access portal credentials(username and password are guest, by default): http://localhost:15672/

   discovery-service(Netflix Eureka server): http://localhost:8761/

   docker exec -it <rabbitmq_container_name> rabbitmqctl list_queues  (to get RabbitMQ queues)

3. discovery-service
4. other services
5. api-gateway
6. frontend npm module

eg. for registration and login
1. check whether redis, RabbitMQ are running or not through Docker. Ifn't run it.
2. discovery-service
3. user-service
4. notification-service
5. api-gateway
6. frontend npm module
  

POSTMAN checking:
{HTTP_method}: {api-gateway_URL}/{specific-api}

eg.,for registration and login

  POST: http://localhost:8080/api/auth/register
  
  POST: http://localhost:8080/api/auth/login

  frontend discovers the microservices through api-gateway



key takeaways:
•accessToken: a short lived JWT. Send it to protected endpoints in the header Authorization: Bearer <accessToken>.
•refreshToken: a longer lived token used to get a new access token after it expires. Send it to POST 
http://localhost:8080/api/auth/refresh-token:
    {
      "refreshToken": "<refreshToken>"
    }
The response includes a new accessToken and refreshToken. In this project, access tokens last 15 minutes and refresh tokens last 7 days.
