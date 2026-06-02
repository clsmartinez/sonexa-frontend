import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../servizos/auth.service';

@Component({
  selector: 'app-rexistro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './rexistro.component.html',
  styleUrl: './rexistro.component.css'
})
export class RexistroComponent implements OnInit {
  formularioRexistro!: FormGroup;

  mensaxeErro = '';
  mensaxeExito = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // se xa hai sesión iniciada, mandamos o usuario directamente ao seu perfil
    if (this.authService.estaLogueado()) {
      this.router.navigate(['/perfil']);
      return;
    }

    // formulario de rexistro con validacións básicas antes de chamar ao backend
    this.formularioRexistro = this.fb.group(
      {
        name: ['', [Validators.required, Validators.minLength(2)]],
        nome_usuario: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        repetirPassword: ['', [Validators.required]]
      },
      {
        validators: this.contrasinaisCoinciden
      }
    );
  }

  rexistrarse(): void {
    this.mensaxeErro = '';
    this.mensaxeExito = '';

    if (this.formularioRexistro.invalid) {
      this.formularioRexistro.markAllAsTouched();
      this.mensaxeErro = 'Revisa os campos do formulario.';
      return;
    }

    const datos = {
      name: this.formularioRexistro.value.name.trim(),
      nome_usuario: this.formularioRexistro.value.nome_usuario.trim(),
      email: this.formularioRexistro.value.email.trim(),
      password: this.formularioRexistro.value.password
    };

    this.authService.rexistro(datos).subscribe({
      next: resposta => {
        // ao crear a conta xa se garda a sesión para entrar sen facer login outra vez
        this.authService.gardarSesion(resposta);
        this.mensaxeExito = 'Conta creada correctamente.';

        setTimeout(() => {
          this.router.navigate(['/perfil']);
        }, 700);
      },
      error: erro => {
        console.error('Erro rexistro:', erro);

        if (erro.status === 422) {
          this.mensaxeErro = 'Revisa os datos. Pode que ese correo xa estea rexistrado.';
        } else {
          this.mensaxeErro = 'Non se puido crear a conta.';
        }
      }
    });
  }

  campoInvalido(campo: string): boolean {
    const control = this.formularioRexistro.get(campo);
    return !!control && control.invalid && control.touched;
  }

  contrasinaisNonCoinciden(): boolean {
    return (
      this.formularioRexistro.hasError('contrasinaisNonCoinciden') &&
      !!this.formularioRexistro.get('repetirPassword')?.touched
    );
  }

  private contrasinaisCoinciden(control: AbstractControl): ValidationErrors | null {
    // validador xeral do formulario para comprobar que as dúas contrasinais sexan iguais
    const password = control.get('password')?.value;
    const repetirPassword = control.get('repetirPassword')?.value;

    if (!password || !repetirPassword) {
      return null;
    }

    return password === repetirPassword ? null : { contrasinaisNonCoinciden: true };
  }
}