FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY pom.xml .
RUN mvn -q -DskipTests dependency:go-offline
COPY src ./src
RUN mvn -q -DskipTests package

FROM ghcr.io/graalvm/jdk-community:21
RUN microdnf install -y curl shadow-utils \
    && microdnf clean all \
    && useradd --system --uid 10001 app
RUN mkdir -p /home/app && chown 10001:0 /home/app
WORKDIR /app
COPY --from=build /workspace/target/polyglotmesh-0.1.0.jar app.jar
RUN mkdir -p /app/extracted \
    && cd /app/extracted \
    && jar xf ../app.jar \
    && cp -r BOOT-INF/classes /app/classes \
    && cp -r BOOT-INF/lib /app/lib \
    && rm -rf /app/extracted
USER 10001
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70", "-cp", "/app/classes:/app/lib/*", "com.polyglotmesh.PolyglotMeshApplication"]
