package com.clinic.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import java.time.Duration;

@Service
public class S3StorageService {

    @Value("${aws.s3.bucket}")
    private String bucket;
    @Value("${aws.s3.region}")
    private String region;
    @Value("${aws.access.key}")
    private String accessKey;
    @Value("${aws.secret.key}")
    private String secretKey;

    private StaticCredentialsProvider creds() {
        return StaticCredentialsProvider.create(
                AwsBasicCredentials.create(accessKey, secretKey));
    }

    // Upload a PDF byte array to S3
    // Returns a presigned download URL valid for 1 hour
    public String uploadPrescriptionPdf(byte[] pdfBytes, String fileName) {
        S3Client client = S3Client.builder()
                .region(Region.of(region))
                .credentialsProvider(creds())
                .build();

        client.putObject(
                PutObjectRequest.builder()
                        .bucket(bucket)
                        .key("prescriptions/" + fileName)
                        .contentType("application/pdf")
                        .build(),
                RequestBody.fromBytes(pdfBytes));

        return generatePresignedUrl("prescriptions/" + fileName);
    }

    // Upload a CSV file to S3
    public String uploadCsv(byte[] csvBytes, String fileName) {
        S3Client client = S3Client.builder()
                .region(Region.of(region))
                .credentialsProvider(creds())
                .build();

        client.putObject(
                PutObjectRequest.builder()
                        .bucket(bucket)
                        .key("exports/" + fileName)
                        .contentType("text/csv")
                        .build(),
                RequestBody.fromBytes(csvBytes));

        return generatePresignedUrl("exports/" + fileName);
    }

    // Create a temporary download URL (valid 1 hour)
    public String generatePresignedUrl(String s3Key) {
        S3Presigner presigner = S3Presigner.builder()
                .region(Region.of(region))
                .credentialsProvider(creds())
                .build();

        GetObjectPresignRequest req = GetObjectPresignRequest.builder()
                .signatureDuration(Duration.ofHours(1))
                .getObjectRequest(r -> r.bucket(bucket).key(s3Key))
                .build();

        return presigner.presignGetObject(req).url().toString();
    }
}