import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../servizos/auth.service';

@Component({
  selector: 'app-iniciar-sesion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './iniciar-sesion.component.html',
  styleUrl: './iniciar-sesion.component.css'
})
export class IniciarSesionComponent implements OnInit {
  formularioLogin!: FormGroup;

  mensaxeErro = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // se xa hai unha sesión iniciada, non ten sentido quedar nesta pantalla
    if (this.authService.estaLogueado()) {
      this.router.navigate(['/perfil']);
      return;
    }

    // formulario básico de login, co checkbox para decidir se se garda a sesión
    this.formularioLogin = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      lembrarSesion: [false]
    });
  }

  iniciarSesion(): void {
    this.mensaxeErro = '';

    if (this.formularioLogin.invalid) {
      this.formularioLogin.markAllAsTouched();
      this.mensaxeErro = 'Completa correctamente todos os campos.';
      return;
    }

    this.authService.login({
      email: this.formularioLogin.value.email,
      password: this.formularioLogin.value.password
    }).subscribe({
      next: resposta => {
        // garda o token e os datos do usuario, usando ou non o lembrar sesión
        this.authService.gardarSesion(
          resposta,
          this.formularioLogin.value.lembrarSesion
        );

        this.router.navigate(['/perfil']);
      },
      error: erro => {
        console.error('Erro login:', erro);

        if (erro.status === 401) {
          this.mensaxeErro = 'Correo ou contrasinal incorrectos.';
        } else {
          this.mensaxeErro = 'Erro ao iniciar sesión.';
        }
      }
    });
  }

  campoInvalido(campo: string): boolean {
    const control = this.formularioLogin.get(campo);
    return !!control && control.invalid && control.touched;
  }
}