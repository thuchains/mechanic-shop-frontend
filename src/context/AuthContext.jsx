import React, { createContext, useContext, useState, useEffect } from "react";
 
const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    return context;
}
const API_URL = import.meta.env.VITE_API_URL || 'https://mechanic-shop-backend.onrender.com'
const TOKEN_KEY = 'mechanic_token';
const ID_KEY = "mechanic_id"
const MECHANIC_KEY = "mechanic";

async function request(path, { method = "GET", body, headers = {}, signal } = {}) {
    const token = localStorage.getItem(TOKEN_KEY);
   
    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
    },
        body: body ? JSON.stringify(body) : undefined,
        signal,
    });
    

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
        ? await response.json().catch(() => ({})) : ((t) => (t ? { message: t } : {})) (await response.text())

    if (!response.ok) {
        const error = new Error(data?.message || response.statusText || "Request failed");
        error.status = response.status;
        error.data = data;
        throw error; 
    }
    return data;
}



export const AuthProvider = ({ children }) => {
    const [mechanic, setMechanic] = useState(() => {
        const cached = localStorage.getItem(MECHANIC_KEY);
        return cached ? JSON.parse(cached) : null;
    });
    const [loading, setLoading] = useState(true);
    const [bootError, setBootError] = useState("");

    useEffect(() => {
        if (mechanic) {
            localStorage.setItem(MECHANIC_KEY, JSON.stringify(mechanic));
        } else {
            localStorage.removeItem(MECHANIC_KEY);
        }
    }, [mechanic])

    useEffect(() => {
        const token = localStorage.getItem(TOKEN_KEY);
        const id = localStorage.getItem(ID_KEY);

        if (!token || !id) { 
            setLoading(false)
            return
        }

        (async () => {
            try {
                const user = await request(`/mechanics/${id}`);
                setMechanic(user);
            } catch (e) {
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(ID_KEY);
                setMechanic(null)
                setBootError(e?.data?.message || e.message || "Failed to restore session");
            } finally {
                setLoading(false);
            }
        }) ();
    }, []);

    const login = async ( {email, password} ) => {
        const data = await request("/mechanics/login", {
            method: "POST",
            body: { email, password }
        })

        if (!data?.token) throw new Error("No token");
        if (!data?.id) throw new Error("No Mechanic ID in login response")
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(ID_KEY, String(data.id))
        // fetch the mechanic object now that token/id are stored so UI updates immediately
        try {
            const user = await request(`/mechanics/${data.id}`);
            setMechanic(user);
        } catch (e) {
            // if fetching user fails, clear stored credentials
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(ID_KEY);
            throw e;
        }
    }

    const register = async (body) => {
        return await request("/mechanics", {
            method: "POST",
            body
        })
    }

    const logout = () => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(ID_KEY)
        setMechanic(null)
    }

    const updateMechanic = async (id, updates) => {
        const body = { ...updates }
        if (!body.password) delete body.password 
        
        const updated = await request(`/mechanics/${id}`, {
            method: "PUT",
            body
        })
        setMechanic(updated)
        return updated
    }

    const deleteMechanic = async (id) => {
        await request(`/mechanics/${id}`, { method: "DELETE" })

        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(ID_KEY)
        setMechanic(null)
    }



    const value = {
        mechanic,
        setMechanic,
        loading, 
        bootError,
        login,
        register,
        updateMechanic,
        logout,
        deleteMechanic
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )

}