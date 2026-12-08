
const {Organization}=require("../models/organization")

const bcrypt=require("bcrypt")
const jwt=require("jsonwebtoken")

const register=async(req,res)=>{

    try{
        const{email,name, phone, password, description}=req.body;

        const hashedPass=await bcrypt.hash(password , 10)

        const logo = req.file ? req.file.path : null;

        const organization=await Organization.create({
            name,email,password:hashedPass, description, phone,  logo
        });

        const accessToken = jwt.sign(
            { organizationId: organization._id },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );


        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: true, 
            sameSite: "none",
            maxAge: 15 * 60 * 1000
        });
       


        res.status(200).json({
            message:"organization registered successfully",
            organization:{
                email:organization.email,
                id:organization._id,
                name:organization.name
            },
            token:accessToken
        })

    }
    catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
}



const login=async(req,res)=>{

    try{

        const email=req.body.email;
        const  password=req.body.password;
        
        const organization = await Organization.findOne({ email });

        console.log("Email received:", email);
        console.log("organization found:", !!organization);

        if (!organization) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        
        const isPasswordCorrect = await bcrypt.compare(
            password,
            organization.password
        );

        console.log("Password correct:", isPasswordCorrect);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }


        const accessToken = jwt.sign(
            { organizationId: organization._id },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: true, 
            sameSite: "none",
            maxAge: 15 * 60 * 1000
        });
  
        res.status(200).json({
            message: "Login successful",
            organization: {
                id: organization._id,
                name: organization.role,
                email: organization.email,
            },
            token:accessToken

        });

    } 
    catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports={register , login}