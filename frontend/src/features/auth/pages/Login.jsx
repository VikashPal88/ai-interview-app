import React, { useState } from 'react'
import "../auth.form.scss"
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'

const Login = () => {

    const { loading, handleLogin } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();


    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        try {
            await handleLogin({ email, password })
            navigate("/")
        } catch (err) {
            setError(err.response?.data?.message || "Unable to login. Please try again.")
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
                <h1>Login</h1>

                <form onSubmit={handleSubmit}>
                    {error && <p className="form-error">{error}</p>}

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
                            autoComplete="current-password"
                            required />
                    </div>

                    <button type="submit" className='button primary-button'>
                        Login
                    </button>
                </form>

                <p>don't have an account? <Link to="/register">Register</Link> </p>
            </div>
        </main>
    )
}

export default Login
