package com.insuretech.survey.utils;

import java.nio.charset.StandardCharsets;
import java.security.DigestException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.insuretech.survey.constant.CommonConstants;
import com.insuretech.survey.constant.Keys;

public class Encryption extends Keys {

	static Logger log = LoggerFactory.getLogger(Encryption.class);

	public static String encryptPayload(String plainText, String keyType) {
	    String methodName = "encryptPayload";

	    try {
	        switch (keyType.toUpperCase()) {
	            case CommonConstants.ORIENTAL_KEY_TYPE:
	                return encryptData(plainText, Keys.ORIENTAL_KEY_AES);

	            default:
	                throw new IllegalArgumentException("Unsupported key type: " + keyType);
	        }

	    } catch (Exception e) {
	        log.error("{} - Encryption failed for keyType={}", methodName, keyType, e.getLocalizedMessage());
            e.printStackTrace();
	    }
	    
	    return null;
	}
	
	public static String deCryptPayload(String plainText, String keyType) {
	    String methodName = "deCryptPayload";

	    try {
	        switch (keyType.toUpperCase()) {
	            case CommonConstants.ORIENTAL_KEY_TYPE:
	                return decryptData(plainText, Keys.ORIENTAL_KEY_AES);

	            default:
	                throw new IllegalArgumentException("Unsupported key type: " + keyType);
	        }

	    } catch (Exception e) {
	        log.error("{} - Decryption failed for keyType={}", methodName, keyType, e.getLocalizedMessage());
            e.printStackTrace();
	    }
	    
	    return null;
	}
	
	private static String encryptData(String plainText, String key) throws Exception {

        byte[] salt = new byte[8];
        SecureRandom random = new SecureRandom();
        random.nextBytes(salt);

        MessageDigest md5 = MessageDigest.getInstance("MD5");
        final byte[][] keyAndIV = GenerateKeyAndIV2(32, 16, 1, salt, key.getBytes(StandardCharsets.UTF_8), md5);
        SecretKeySpec keyV = new SecretKeySpec(keyAndIV[0], "AES");
        IvParameterSpec iv = new IvParameterSpec(keyAndIV[1]);


        Cipher aesCBC = Cipher.getInstance("AES/CBC/PKCS5Padding");
        aesCBC.init(Cipher.ENCRYPT_MODE, keyV, iv);


        byte[] encryptedData = aesCBC.doFinal(plainText.getBytes(StandardCharsets.UTF_8));


        byte[] cipherData = new byte[16 + encryptedData.length];
        System.arraycopy("Salted__".getBytes(StandardCharsets.UTF_8), 0, cipherData, 0, 8);
        System.arraycopy(salt, 0, cipherData, 8, 8);
        System.arraycopy(encryptedData, 0, cipherData, 16, encryptedData.length);


        return Base64.getEncoder().encodeToString(cipherData);
    }

	private static byte[][] GenerateKeyAndIV2(int keyLength, int ivLength, int iterations, byte[] salt, byte[] password, MessageDigest md) {
        int digestLength = md.getDigestLength();
        int requiredLength = (keyLength + ivLength + digestLength - 1) / digestLength * digestLength;
        byte[] generatedData = new byte[requiredLength];
        int generatedLength = 0;

        try {
            md.reset();

            while (generatedLength < keyLength + ivLength) {
                if (generatedLength > 0)
                    md.update(generatedData, generatedLength - digestLength, digestLength);
                md.update(password);
                if (salt != null)
                    md.update(salt, 0, 8);
                md.digest(generatedData, generatedLength, digestLength);

                for (int i = 1; i < iterations; i++) {
                    md.update(generatedData, generatedLength, digestLength);
                    md.digest(generatedData, generatedLength, digestLength);
                }

                generatedLength += digestLength;
            }

            byte[][] result = new byte[2][];
            result[0] = Arrays.copyOfRange(generatedData, 0, keyLength);
            if (ivLength > 0)
                result[1] = Arrays.copyOfRange(generatedData, keyLength, keyLength + ivLength);

            return result;

        } catch (DigestException e) {
            throw new RuntimeException(e);
        } finally {
            Arrays.fill(generatedData, (byte) 0);
        }
    }

	
	private static String decryptData(String encryptedText, String key) throws Exception {

	    byte[] cipherData = Base64.getDecoder().decode(encryptedText);

	    String saltHeader = new String(cipherData, 0, 8, StandardCharsets.UTF_8);
	    if (!"Salted__".equals(saltHeader)) {
	        throw new IllegalArgumentException("Invalid encrypted payload (missing Salted__)");
	    }

	    byte[] salt = Arrays.copyOfRange(cipherData, 8, 16);

	    byte[] encryptedBytes = Arrays.copyOfRange(cipherData, 16, cipherData.length);

	    // 4️⃣ Generate key + IV (same method as encryption)
	    MessageDigest md5 = MessageDigest.getInstance("MD5");
	    byte[][] keyAndIV = GenerateKeyAndIV2(
	            32, 16, 1, salt,
	            key.getBytes(StandardCharsets.UTF_8),
	            md5
	    );

	    SecretKeySpec keySpec = new SecretKeySpec(keyAndIV[0], "AES");
	    IvParameterSpec ivSpec = new IvParameterSpec(keyAndIV[1]);

	    // 5️⃣ Decrypt
	    Cipher aesCBC = Cipher.getInstance("AES/CBC/PKCS5Padding");
	    aesCBC.init(Cipher.DECRYPT_MODE, keySpec, ivSpec);

	    byte[] decrypted = aesCBC.doFinal(encryptedBytes);

	    return new String(decrypted, StandardCharsets.UTF_8);
	}

}
