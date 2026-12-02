const Item = require("../models/Item");
const Activity = require("../models/Activity");

async function createItem(req, res) {
  try {
    const activity = await Activity.findById(req.params.activityId);
    if (!activity) {
      return res.status(404).json({ message: "Activity not Found" });
    }

    const { name, description, price, isPopular } = req.body;
    const newItem = await Item.create({
      name,
      description,
      price,
      isPopular,
    });

    // add the new item to the activity menu
    await Activity.findByIdAndUpdate(req.params.activityId, {
      $push: { menu: newItem._id },
    });

    return res.status(201).json(newItem);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getAllItems(req, res) {
  try {
    // get only the items in this activity menu
    const activity = await Activity.findById(req.params.activityId).populate(
      "menu",
    );
    if (!activity) {
      return res.status(404).json({ message: "Activity not Found" });
    }
    return res.status(200).json(activity.menu);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getOneItem(req, res) {
  try {
    const oneItem = await Item.findById(req.params.itemId);
    if (!oneItem) {
      return res.status(404).json({ message: "Item not Found" });
    }

    return res.status(200).json({ item: oneItem });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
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
    return res.status(200).json(updatedItem);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function deleteOneItem(req, res) {
  try {
    const foundItem = await Item.findById(req.params.itemId);

    if (!foundItem) {
      return res.status(404).json({ message: "Item not Found" });
    }

    await Item.findByIdAndDelete(req.params.itemId);

    // remove the item from any activity menu that has it
    await Activity.updateMany(
      { menu: req.params.itemId },
      { $pull: { menu: req.params.itemId } },
    );

    return res.sendStatus(204);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  createItem,
  getAllItems,
  getOneItem,
  updateOneItem,
  deleteOneItem,
};
