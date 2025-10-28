import React, { useEffect, useState, useMemo } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Navigate, useNavigate } from 'react-router-dom';
import './ProfileView.css'

const ProfileView = () => {
    const { logout, mechanic, updateMechanic, loading, deleteMechanic } = useAuth();
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    const [ok, setOk] = useState("")
    const navigate = useNavigate()
    const [deleting, setDeleting] = useState(false)
    
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: "",
        salary: "",
        address: "",
        password: "",
    })


    useEffect(() => {
        if (mechanic) {
            setForm({
                first_name: mechanic.first_name || "",
                last_name: mechanic.last_name || "",
                email: mechanic.email || "",
                salary: String(mechanic?.salary ?? "") || "",
                address: mechanic.address || "",
                password: "",
            })
        }
    }, [mechanic])
    
    const changed = useMemo(() => {
        if(!mechanic) {
            return false
        }
        return (
            form.first_name !== (mechanic.first_name || "") ||
            form.last_name !== (mechanic.last_name || "") ||
            form.email !== (mechanic.email || "") ||
            form.address !== (mechanic.address || "") ||
            String(form.salary) !== String(mechanic.salary ?? "") ||
            form.password.length > 0
        )
    }, [form, mechanic])

    const canSubmit = 
        !!mechanic &&
        changed &&
        form.first_name.trim() &&
        form.last_name.trim() &&
        form.email.trim() &&
        form.address.trim() &&
        (form.salary === "" || !Number.isNaN(Number(form.salary))) &&
        !saving
    

    const onSave = async (e) => {
        e.preventDefault()

        if (!mechanic) {
            return
        }

        setError("")
        setOk("")
        setSaving(true)
        try {
            const payload = {
                first_name: form.first_name.trim(),
                last_name: form.last_name.trim(),
                email: form.email.trim().toLowerCase(),
                address: form.address.trim(),
                ...(form.salary !== "" ? { salary: Number(form.salary) } : {}),
                ...(form.password ? { password: form.password } : {})
            }
            await updateMechanic(mechanic.id, payload)
            setOk("Profile successfully updated!")
            setForm((f) => ({ ...f, password: ""}))
        } catch(e) {
            setError(e?.data?.message || e.message || "Update failed")
            
        } finally {
            setSaving(false)
        }

    }

    const onLogout = () => {
        logout()
        navigate("/login", { replace: true })
    }

    const onChange = (e) => {
        const { name, value } = e.target
        setForm(f => ({ ...f, [name]: value }))
    }

    if (!loading && !mechanic) {
        return <Navigate to="/login" replace/>
    }

    const onDelete = async () => {
        if (!mechanic) {
            return
        }
        const ok = confirm("Are you sure you want to delete your account?")
        if (!ok) {
            return
        }
        setDeleting(true)
        try {
            await deleteMechanic(mechanic.id)
            navigate("/login", { replace: true })
        } catch (e) {
            setError(e?.data?.message || e.message || "Delete failed")
        } finally {
            setDeleting(false)
        }
    }

  return (
    <div className="profile-view">
        <h2>My Profile</h2>
        {error && <div className="error">{error}</div>}
        {ok && <div className="success">{ok}</div>}
        <form onSubmit={onSave} className="profile-form">
            <div className="form-row">
                <label>First Name</label>
                <input type="text" name='first_name' value={form.first_name} onChange={onChange} />
            </div>
            <div className="form-row">
                <label>Last Name</label>
                <input type="text" name='last_name' value={form.last_name} onChange={onChange} />
            </div>
            <div className="form-row">
                <label>Email</label>
                <input type="text" name='email' value={form.email} onChange={onChange} />
            </div>
            <div className="form-row">
                <label>Address</label>
                <input type="text" name='address' value={form.address} onChange={onChange} />
            </div>
            <div className="form-row">
                <label>Salary</label>
                <input type="number" name='salary' value={form.salary} onChange={onChange} min="0"/>
            </div>
            <div className="form-row">
                <label>New Password (optional)</label>
                <input type="password" name='password' value={form.password} onChange={onChange} placeholder='Leave blank to keep current password' />
            </div>
            <div className="form-btns">
                <button type='submit' disabled={!canSubmit}>{saving ? "Saving..." : "Save Changes"}</button>
                <button type='button' onClick={onLogout} className="btn">Logout</button>
                <button type='button' onClick={onDelete}>Delete Account</button>
            </div>

        </form>
    </div>
  )
}

export default ProfileView