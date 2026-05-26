import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PeComponent } from './compoñentes/pe/pe.component';
import { CabeceiraComponent } from './compoñentes/cabeceira/cabeceira.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,CabeceiraComponent,PeComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'sonexa';
}
