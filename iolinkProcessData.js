module.exports = function(RED) {

    function IolinkProcessData(config) {
        RED.nodes.createNode(this,config);
        const node = this;
        
        const X = config.X;
		const index = config.index;
		const octet = config.octet;
		const convert = config.convert;
		const scale = config.scale;
        const metrique = config.metrique;
		const warp10 = config.warp10;
		const unite = config.unite;
		const bat = config.bat;
		const salle= config.salle;
		const lycee= config.lycee;
		const retention = config.retention;

        node.on('input', function(msg) {
            
            var pdin = msg.payload.data.payload["/iolinkmaster/port["+X+"]/iolinkdevice/pdin"];
			
            // si la trame est encapsulée
            if (pdin.data) {
                pdin = pdin.data;
            }

            pdin = pdin.substring(index*2,index*2+octet*2);

			if (convert == 1){
				pdin = pdin;   
			} 
			if (convert == 2){
				pdin = parseInt(pdin, 16) * scale;  
			} 
			if (convert == 3){
				pdin = pdin.substring(0,8);
				var int = parseInt(pdin, 16);
				var sign = (int >>> 31) ? -1 : 1;
				var exp = (int >>> 23 & 0xff) - 127;
				var mantissa = ((int & 0x7fffff) + 0x800000).toString(2);
				var float32 = 0;
				var i=0;
				for (i = 0; i < mantissa.length; i += 1) { float32 += parseInt(mantissa[i]) ? Math.pow(2, exp) : 0; exp-- }
				pdin = float32.toFixed(2) * sign * scale;   
			} 

            msg.payload = pdin;

            // affichage sous le node
            node.status({
                fill:"green",
                shape:"dot",
                text:metrique+" → "+pdin
            });

			if (warp10 == true) {
				const timestamp = Date.now() * 1000;
            	const labels = `unite=${unite},bat=${bat},salle=${salle},lycee=${lycee}`;
            	const attributes = `retention=${retention}`;

            msg.payload = `${timestamp}// ${metrique}{${labels}}{${attributes}} ${pdin}`;

			}


			node.send(msg);
        			
		});
    }

    RED.nodes.registerType("iolinkProcessData",IolinkProcessData);
}