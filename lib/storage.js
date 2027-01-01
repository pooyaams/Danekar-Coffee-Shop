import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const storageClient = new S3Client({
    endpoint: process.env.ARVAN_S3_ENDPOINT,
    region: process.env.ARVAN_S3_REGION,
    credentials: {
        accessKeyId: process.env.ARVAN_S3_ACCESS_KEY,
        secretAccessKey: process.env.ARVAN_S3_SECRET_KEY,
    },
    forcePathStyle: true,
});

export async function uploadFile(file, key) {
    const buffer = Buffer.from(await file.arrayBuffer());

    await storageClient.send(
        new PutObjectCommand({
            Bucket: process.env.ARVAN_S3_BUCKET,
            Key: key,
            Body: buffer,
            ContentType: file.type,
            ACL: "public-read",
        })
    );

    return `https://${process.env.ARVAN_S3_BUCKET}.s3.${process.env.ARVAN_S3_REGION}.arvanstorage.ir/${key}`;
}

export default storageClient;