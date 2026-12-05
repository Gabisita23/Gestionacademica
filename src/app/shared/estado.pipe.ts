import { Pipe, PipeTransform } from '@angular/core';
@Pipe({ name: 'estado', standalone: true })
export class EstadoPipe implements PipeTransform {
  transform(v: number | boolean): string { return v ? 'Activo' : 'Inactivo'; }
}
