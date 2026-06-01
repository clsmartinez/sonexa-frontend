import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BlogPost } from '../../interfaces/blog-post';
import { BlogService } from '../../servizos/blog.service';

@Component({
  selector: 'app-entrada-blog',
  standalone:true,
  imports: [CommonModule, RouterLink],
  templateUrl: './entrada-blog.component.html',
  styleUrl: './entrada-blog.component.css'
})
export class EntradaBlogComponent implements OnInit {
  post?: BlogPost;
  cargando = true;
  mensaxe = '';

  constructor(
    private route: ActivatedRoute,
    public blogService: BlogService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.blogService.obterPost(id).subscribe({
      next: post => {
        this.post = post;
        this.cargando = false;
      },
      error: () => {
        this.mensaxe = 'Non se puido cargar a entrada.';
        this.cargando = false;
      }
    });
  }
}