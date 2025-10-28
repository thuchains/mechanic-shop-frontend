import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom';
import './RegisterView.css'

const RegisterView = () => {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [salary, setSalary] = useState("");
    const [address, setAddress] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // const [form, setForm] = useState({
    //     first_name: "",
    //     last_name: "",
    //     email: "",
    //     pasword: "",
    //     salary: "",
    //     address: "",
    // });

    const onSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        const body = {
            first_name: firstName,
            last_name: lastName,
            email,
            password,
            salary: Number(salary),
            address
        };
        console.log(JSON.stringify(body))
        try {
            let response = await register(body)
            console.log(`Response: ${JSON.stringify(response)}`)
            navigate("/login", { replace: true })
        } catch (e) {
            setError(e?.data?.message || e.message || "Registration failed")
        } finally {
            setLoading(false)
        }
    }

    const canSubmit = 
        firstName.trim() &&
        lastName.trim() &&
        email.trim() &&
        password.length >= 4 &&
        address.trim() &&
        salary != "" && !Number.isNaN(Number(salary))
    


    return (
        <div className="register-view">
                <div className="register-card">
                        <h2>Register a Mechanic</h2>
                        {error && <div className="error">{error}</div>}
                        <form onSubmit={onSubmit} className="register-form">
                                <input type="text" placeholder='First' value={firstName} name='firstName' onChange={(e) => setFirstName(e.target.value)} required/>
                                <input type="text" placeholder='Last' value={lastName} name='lastName' onChange={(e) => setLastName(e.target.value)} required/>
                                <input type="email" placeholder='Email' value={email} name='email' onChange={(e) => setEmail(e.target.value)} required/>
                                <input type="password" placeholder='Password' value={password} name='password' onChange={(e) => setPassword(e.target.value)} required minLength={4}/>
                                <input type="number" placeholder='Salary' value={salary} name='salary' onChange={(e) => setSalary(e.target.value)} required/>
                                <input type="text" placeholder='123 Address St, Springfield, IL 99999' value={address} name='address' onChange={(e) => setAddress(e.target.value)} required/>
                                <button type='submit' disabled={!canSubmit || loading}>{loading ? "Registering..." : "Register"}</button>
                        </form>
                </div>
        </div>
    )
}

export default RegisterView