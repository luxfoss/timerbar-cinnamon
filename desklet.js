const Desklet = imports.ui.desklet;
const St = imports.gi.St;

function MyDesklet(metadata, desklet_id) {
    this._init(metadata, desklet_id);
}

MyDesklet.prototype = {
    __proto__: Desklet.Desklet.prototype,

    _init: function(metadata, desklet_id) {
        Desklet.Desklet.prototype._init.call(this, metadata, desklet_id);

        // Create a main container
        this.container = new St.Bin({
            style_class: "my-container"
        });

        // Create a label
        this.label = new St.Label();
        this.label.set_text("Hello, Cinnamon!");

        // Add label to container, and container to desklet
        this.container.add_actor(this.label);
        this.setContent(this.container);
    }
};

function main(metadata, desklet_id) {
    return new MyDesklet(metadata, desklet_id);
}