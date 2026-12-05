import { Directive, ElementRef, Input, OnChanges, inject } from '@angular/core';
// Pinta la nota: verde si aprueba (>= 11), rojo si desaprueba.
@Directive({ selector: '[appNota]', standalone: true })
export class NotaDirective implements OnChanges {
  @Input('appNota') nota = 0;
  private el = inject(ElementRef<HTMLElement>);
  ngOnChanges() {
    this.el.nativeElement.style.color = this.nota >= 11 ? '#15803d' : '#b91c1c';
    this.el.nativeElement.style.fontWeight = '600';
  }
}
