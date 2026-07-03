import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth';

const Register = () => {

    const navigate = useNavigate()
    const { loading, handleRegister } = useAuth();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");


    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        try {
            const data = await handleRegister({ username, email, password })
            if (data?.user) {
                navigate("/")
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to register. Please try again.")
        }
    }

    if (loading) {
        return (
            <main>
                <h1>Loading.....</h1>
            </main>
        )
    }

    return (
        <main>
            <div className='form-container'>
                <h1>Register</h1>

                <form onSubmit={handleSubmit}>
                    {error && <p className="form-error">{error}</p>}

                    <div className='input-group'>
                        <label htmlFor="username">Username</label>
                        <input
                            value={username}
                            onChange={(e) => { setUsername(e.target.value) }}
                            type="text"
                            id="username"
                            name='username'
                            placeholder='Enter username'
                            autoComplete="username"
                            required />
                    </div>
                    <div className='input-group'>
                        <label htmlFor="email">Email</label>
                        <input
                            value={email}
                            onChange={(e) => { setEmail(e.target.value) }}
                            type="email"
                            id="email"
                            name='email'
                            placeholder='Enter email address'
                            autoComplete="email"
                            required />
                    </div>

                    <div className='input-group'>
                        <label htmlFor="password">Password</label>
                        <input
                            value={password}
                            onChange={(e) => { setPassword(e.target.value) }}
                            type="password"
                            name="password"
                            id="password"
                            placeholder='Enter password'
                            autoComplete="new-password"
                            required />
                    </div>

                    <button type="submit" className='button primary-button'>
                        Register
                    </button>
                </form>

                <p>Already have an account ? <Link to="/login">Login</Link> </p>
            </div>
        </main>
    )
}

export default Register
