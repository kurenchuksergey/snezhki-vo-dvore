FROM eclipse-temurin:21-jdk AS build
WORKDIR /src
COPY *.java ./
RUN javac -encoding UTF-8 -d /out *.java

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /out ./
CMD ["java", "-Xmx64m", "-XX:+UseSerialGC", "-Dstdout.encoding=UTF-8", "-Dstderr.encoding=UTF-8", "Bot"]
