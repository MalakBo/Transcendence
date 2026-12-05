import "dotenv/config";

const appName = process.env["APP_NAME"];

export function verifyEmail({ name, code, ttlMinute })
{
    const subject = "Your " + appName + " verification code";
    
    let greeting = "Hi,";
    if (name)
    {
        greeting = "Hello " + name + ",";
    }

    const text = greeting + "\n\n" + "Your verification code for " + appName + " is:\n\n" +
                    code + "\n\n" + "This code expires in " + ttlMinute + " minutes.\n\n" +
                    "If you did not create an account, ignore this email.";

    const html = 
    "<h2>" + appName + "</h2>" +
    "<p>" + greeting + "</p>" +
    "<p>Your verification code is:</p>"+
    "<p>" + code + "</p>" +
    "<p>This code expires in " + ttlMinute + " minutes.</p>" +
    "<p>If you did not create an account, ignore this email.</p>";

    return { subject, text, html };
}
