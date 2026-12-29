const productsService = require('../services/productsService');

const requiredFields = ['name', 'category', 'price', 'brand'];

function validateProduct(data, partial = false) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Тело запроса должно быть JSON-объектом';
  }

  if (!partial) {
    for (const field of requiredFields) {
      if (data[field] === undefined || data[field] === '') {
        return `Поле ${field} обязательно`;
      }
    }
  }

  for (const field of ['name', 'category', 'brand']) {
    if (data[field] !== undefined && (typeof data[field] !== 'string' || !data[field].trim())) return `Поле ${field} должно быть непустой строкой`;
  }
  if (data.inStock !== undefined && typeof data.inStock !== 'boolean') return 'Поле inStock должно быть логическим';

  if (data.price !== undefined &&
      (data.price === null || typeof data.price === 'boolean' || String(data.price).trim() === '' || !Number.isFinite(Number(data.price)) || Number(data.price) < 0)) {
    return 'Цена должна быть неотрицательным числом';
  }

  return null;
}

function getAll(req, res, next) {
  try {
    res.json(productsService.getAll(req.query));
  } catch (error) {
    next(error);
  }
}

function getById(req, res, next) {
  try {
    const product = productsService.getById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
}

function create(req, res, next) {
  try {
    const validationError = validateProduct(req.body);

    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const product = productsService.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
}

function update(req, res, next) {
  try {
    const validationError = validateProduct(req.body, true);

    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const product = productsService.update(req.params.id, req.body);

    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    res.status(200).json(product);
  } catch (error) {
    next(error);
  }
}

function remove(req, res, next) {
  try {
    const removed = productsService.remove(req.params.id);

    if (!removed) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};
