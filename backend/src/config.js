import "dotenv/config";
export const env=process.env;
export function validateConfig(){
 if(!env.MONGODB_URI||!env.JWT_ACCESS_SECRET||env.JWT_ACCESS_SECRET.length<32||env.JWT_ACCESS_SECRET.startsWith("replace-"))throw Error("Configure MONGODB_URI and a strong JWT_ACCESS_SECRET");
 if(!env.CLIENT_ORIGIN)throw Error("Configure CLIENT_ORIGIN");
}
export const production=env.NODE_ENV==="production";
