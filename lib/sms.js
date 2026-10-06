export async function sendOtpSms(phone, code) {
    const response = await fetch(
        "https://api.iranpayamak.com/ws/v1/sms/pattern",
        {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Api-Key": process.env.FARAZSMS_API_KEY,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                code: process.env.FARAZSMS_PATTERN_CODE,
                attributes: {
                    code,
                },
                recipient: phone,
                line_number: process.env.FARAZSMS_LINE_NUMBER,
                number_format: "english",
            }),
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data?.message || "SMS sending failed");
    }

    return data;
}