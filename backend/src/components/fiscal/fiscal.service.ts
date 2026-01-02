import { Injectable } from '@nestjs/common';
import { CreateFiscalInput } from './dto/create-fiscal.input';
import { UpdateFiscalInput } from './dto/update-fiscal.input';

@Injectable()
export class FiscalService {
  create(createFiscalInput: CreateFiscalInput) {
    return 'This action adds a new fiscal';
  }

  findAll() {
    return `This action returns all fiscal`;
  }

  findOne(id: number) {
    return `This action returns a #${id} fiscal`;
  }

  update(id: number, updateFiscalInput: UpdateFiscalInput) {
    return `This action updates a #${id} fiscal`;
  }

  remove(id: number) {
    return `This action removes a #${id} fiscal`;
  }
}
