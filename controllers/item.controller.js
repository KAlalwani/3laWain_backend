const Item = require("../models/Item");

async function createItem(req, res) {
  try {
    const {
      name,
      description,
      price,
      isPopular,
    } = req.body;
    const newItem = await Item.create({
      name,
      description,
      price,
      isPopular,
    });
    res.status(201).json(newItem);
  } catch (err) {
    console.log(err);
  }
}

async function getAllItems(req, res) {
  try {
    const allItems = await Item.find();
    res.status(200).json(allItems);
  } catch (err) {
    console.log(err);
  }
}

async function getOneItem(req, res) {
  try {
    const oneItem = await Item.findById(req.params.itemId);
    if (!oneItem) {
      return res.status(404).json({ message: "Item not Found" });
    }

    res.status(200).json({ item: oneItem });
  } catch (err) {
    console.log(err);
  }
}

async function updateOneItem(req, res) {
  try {
    const foundItem = await Item.findById(req.params.itemId);

    if (!foundItem) {
      return res.status(404).json({ message: "Item not Found" });
    }
    const updatedItem = await Item.findByIdAndUpdate(
      req.params.itemId,
      {
        name: req.body.name,
        description: req.body.description,
        price: req.body.price,
        isPopular: req.body.isPopular,
      },
      { returnDocument: "after", runValidators: true },
    );
    res.status(200).json(updatedItem);
  } catch (err) {
    console.log(err);
  }
}

async function deleteOneItem(req, res) {
  try {
    const foundItem = await Item.findById(req.params.itemId);

    if (!foundItem) {
      return res.status(404).json({ message: "Item not Found" });
    }

    const deletedItem = await Item.findByIdAndDelete(req.params.itemId);

    res.sendStatus(204);
  } catch (err) {
    console.log(err);
  }
}

module.exports = {
  createItem,
  getAllItems,
  getOneItem,
  updateOneItem,
  deleteOneItem,
};
