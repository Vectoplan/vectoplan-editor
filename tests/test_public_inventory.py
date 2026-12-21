from flask import Flask

from routes.editor import _build_library_config_from_config


def test_inventory_uses_public_library_address(monkeypatch):
    app = Flask(__name__)
    monkeypatch.setenv("VECTOPLAN_LIBRARY_PUBLIC_BASE_URL", "http://localhost:8101/")
    app.config["VECTOPLAN_LIBRARY_BASE_URL"] = "http://vectoplan-library:5000"
    with app.app_context():
        library = _build_library_config_from_config()
        assert library["userInventoryUrl"] == "http://localhost:8101/user-inventar"
        assert library["creativeInventoryUrl"] == "http://localhost:8101/creative-inventar"
        app.config["VECTOPLAN_EDITOR_USER_INVENTORY_URL"] = "/inventory"
        assert _build_library_config_from_config()["userInventoryUrl"] == "/inventory"
