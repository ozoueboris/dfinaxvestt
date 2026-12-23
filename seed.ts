import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma=new PrismaClient();
async function main(){
 const adminPass=await bcrypt.hash("AdminDemo2026!",12), customerPass=await bcrypt.hash("CustomerDemo2026!",12);
 await prisma.user.upsert({where:{email:"admin@dfinaxvest.demo"},update:{},create:{name:"DFINAXVEST Administrator",email:"admin@dfinaxvest.demo",passwordHash:adminPass,role:"ADMIN",status:"ACTIVE",accountRef:"DFX-ADMIN-0001"}});
 const customer=await prisma.user.upsert({where:{email:"customer@dfinaxvest.demo"},update:{},create:{name:"Alex Morgan",email:"customer@dfinaxvest.demo",passwordHash:customerPass,role:"CUSTOMER",status:"ACTIVE",accountRef:"DFX-DEMO-2849",country:"Demo",phone:"+000000000"}});
 await prisma.transaction.upsert({where:{reference:"DFX-DEMO-TX-0001"},update:{},create:{userId:customer.id,type:"DEMO_CREDIT",amountCents:1248050,currency:"EUR",description:"Illustrative opening demo entry",reference:"DFX-DEMO-TX-0001",status:"COMPLETED"}});
}
main().finally(()=>prisma.$disconnect());
