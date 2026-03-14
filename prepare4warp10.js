module.exports = function(RED) {

    function Prepare4Warp10Node(config) {
        RED.nodes.createNode(this, config);
        const node = this;

        const metric = config.metric;
        const unite = config.unite;
        const bat = config.bat;
        const salle = config.salle;
        const lycee = config.lycee;
        const retention = config.retention;

        node.on("input", function(msg) {

            if (msg.payload === undefined) {
                node.error("msg.payload manquant");
                return;
            }

            const timestamp = Date.now() * 1000;

            const labels = `unite=${unite},bat=${bat},salle=${salle},lycee=${lycee}`;
            const attributes = `retention=${retention}`;

            msg.payload = `${timestamp}// ${metric}{${labels}}{${attributes}} ${msg.payload}`;

            node.send(msg);
        });
    }

    RED.nodes.registerType("prepare4warp10", Prepare4Warp10Node);
}
