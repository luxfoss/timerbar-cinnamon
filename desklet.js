const Desklet = imports.ui.desklet;
const St = imports.gi.St;
const Settings = imports.ui.settings;
const Clutter = imports.gi.Clutter;
const Cairo = imports.gi.cairo;
const Mainloop = imports.mainloop;

function MyDesklet(metadata, desklet_id) {
    this._init(metadata, desklet_id);
}

MyDesklet.prototype = {
    __proto__: Desklet.Desklet.prototype,

    _init: function(metadata, desklet_id) {
        Desklet.Desklet.prototype._init.call(this, metadata, desklet_id);

        this.settings = new Settings.DeskletSettings(this, metadata.uuid, desklet_id);
        this.settings.bindProperty(Settings.BindingDirection.IN, "titleText", "titleText", this._onSettingsChanged, null);
        this.settings.bindProperty(Settings.BindingDirection.IN, "bgColor", "bgColor", this._onSettingsChanged, null);
        this.settings.bindProperty(Settings.BindingDirection.IN, "fillColor", "fillColor", this._onSettingsChanged, null);
        this.settings.bindProperty(Settings.BindingDirection.IN, "deskletScale", "deskletScale", this._onSettingsChanged, null);
        
        let scale = this.deskletScale || 1.0;

        this.container = new St.BoxLayout({
            vertical: true,
            style_class: "my-container",
            width: Math.max(160, Math.round(200 * scale)),
            height: Math.max(90, Math.round(120 * scale))
        });

        // 1. Create the Main Title
        this.title = new St.Label({
            style_class: "title"
        });

        // 2. Create the Progress Percentage Label
        this.percentageLabel = new St.Label({
            style_class: "percentage"
        });
        
        this.progressBar = new St.DrawingArea({
            width: Math.max(120, Math.round(180 * scale)),
            height: Math.max(12, Math.round(15 * scale))
        });

        this.progressBar.connect('repaint', (area) => {
            let cr = area.get_context();
            let [width, height] = area.get_surface_size();
            let [success, clr] = Clutter.Color.from_string(this.fillColor);
            
            if (success) {
                cr.setSourceRGBA(clr.red / 255, clr.green / 255, clr.blue / 255, clr.alpha / 255);
            } else {
                cr.setSourceRGB(0, 0.5, 1);
            }

            cr.rectangle(0, 0, width * this.progressValue, height);
            cr.fill();
        });

        // Add everything to the container
        this.container.add_actor(this.title);
        this.container.add_actor(this.percentageLabel); // Add the new label here
        this.container.add_actor(this.progressBar);
        
        
        this.setContent(this.container);
        this._onSettingsChanged();
        this._updateLoop();
    },
    //loop that updates the bar 
    _updateLoop:function(){
        this._onSettingsChanged
        if (this._updateId){
            Mainloop.source_remove(this._updateId);
        }
        this._updateId = Mainloop.timeout_add_seconds(86400, () => this._updateLoop());
    },
    //this prevents memory leaks
    on_desklet_removed: function() {
        if (this._updateId) {
            Mainloop.source_remove(this._updateId);
            this._updateId = null;
        }
    },

    // 3. The Function to calculate Year Progress (JavaScript version)
    _getYearProgress: function() {
        let now = new Date();
        let start = new Date(now.getFullYear(), 0, 0);
        let diff = now - start;
        let oneDay = 1000 * 60 * 60 * 24;
        let dayOfYear = Math.floor(diff / oneDay);

        let isLeap = new Date(now.getFullYear(), 1, 29).getMonth() === 1;
        let totalDays = isLeap ? 366 : 365;

        return (dayOfYear / totalDays); // Returns decimal (0.0 to 1.0)
    },

    _onSettingsChanged: function() {
        let scale = this.deskletScale || 1.0;

        this.container.set_size(
            Math.max(160, Math.round(200 * scale)),
            Math.max(90, Math.round(120 * scale))
        );

        this.progressBar.set_size(
            Math.max(120, Math.round(180 * scale)),
            Math.max(12, Math.round(15 * scale))
        );

        let fontSize = Math.max(10, Math.round(14 * scale));
        this.title.set_style('font-size: ' + fontSize + 'px;');
        this.percentageLabel.set_style('font-size: ' + Math.max(10, Math.round(fontSize * 0.8)) + 'px;');
        this.title.set_text(this.titleText || "Year Progress");

        // 4. Update the progress value and the label text
        this.progressValue = this._getYearProgress();
        let percentString = (this.progressValue * 100).toFixed(0) + "%";
        this.percentageLabel.set_text(percentString);

        this.progressBar.set_style('background-color: ' + this.bgColor + '; border-radius: 4px;');
        this.progressBar.queue_repaint(); 
    }
};

function main(metadata, desklet_id) {
    return new MyDesklet(metadata, desklet_id);
}