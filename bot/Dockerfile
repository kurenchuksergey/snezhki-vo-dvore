FROM eclipse-temurin:21-jdk AS build
RUN apt-get update && apt-get install -y --no-install-recommends libpostgresql-jdbc-java
WORKDIR /src
COPY *.java ./
RUN javac -encoding UTF-8 -d /out *.java && cp -L /usr/share/java/postgresql.jar /out/

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /out ./
CMD ["java", "-Xmx96m", "-XX:+UseSerialGC", "-Dstdout.encoding=UTF-8", "-Dstderr.encoding=UTF-8", "-cp", ".:postgresql.jar", "Bot"]
