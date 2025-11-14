import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import { useAuth } from '../auth/AuthContext';

const schema = yup.object({
  login: yup.string().required('El login es obligatorio').max(40),
  password: yup.string().required('La contraseña es obligatoria').max(200)
});

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema)
  });
  const navigate = useNavigate();
  const { login } = useAuth();

  async function onSubmit(data) {
    try {
      const r = await axios.post('http://localhost:4000/auth/login', data);
      const { token, user } = r.data;
      login(token, user);
      navigate('/');
    } catch (e) {
      alert(e.response?.data?.error || 'Error al autenticar');
    }
  }

  return (
    <div className="container mt-5">
      <h3 className="mb-3">Iniciar sesión</h3>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="mb-3">
          <label>Login</label>
          <input className="form-control" {...register('login')} />
          <small className="text-danger">{errors.login?.message}</small>
        </div>
        <div className="mb-3">
          <label>Contraseña</label>
          <input type="password" className="form-control" {...register('password')} />
          <small className="text-danger">{errors.password?.message}</small>
        </div>
        <button className="btn btn-primary">Entrar</button>
      </form>
    </div>
  );
}

