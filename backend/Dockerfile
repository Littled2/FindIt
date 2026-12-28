FROM alpine:3.20

ARG PB_VERSION=0.22.18
# Filled in by Docker (amd64 or arm64)
ARG TARGETARCH

RUN apk add --no-cache ca-certificates tzdata \
 && wget -q -O /tmp/pb.zip "https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip" \
 && mkdir -p /pb \
 && unzip -q /tmp/pb.zip pocketbase -d /pb \
 && rm /tmp/pb.zip

WORKDIR /pb
COPY pb_hooks ./pb_hooks

EXPOSE 8090
CMD ["./pocketbase", "serve", "--http=0.0.0.0:8090"]
